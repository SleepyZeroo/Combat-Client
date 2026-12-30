const { Client, Events, GatewayIntentBits } = require('discord.js');
const fs = require('fs'), path = require('path');
const { runTasks, NEEDS, invite, commands, onJoin, onUpdate, onInteraction } = require('./logic');

const file = path.join(__dirname, 'token.txt');
const token = (process.env.DISCORD_TOKEN || (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '')).trim();
if (!token) { console.error('Kein Token gefunden. Starte den Bot bitte mit start.command.'); process.exit(1); }

const bot = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] });
/** Direkt auf dem Server angemeldet sind Befehle sofort da. */
async function register(g) {
  try { const c = await g.commands.set(commands); console.log(`Befehle auf ${g.name}: ` + [...c.values()].flatMap(x => x.options.map(o => `/${x.name} ${o.name}`)).join(', ')); return true; }
  catch (e) { console.error(`Die Befehle konnten auf ${g.name} nicht angemeldet werden:`, e.message); return false; }
}
bot.once(Events.ClientReady, async () => {
  console.log(`\nVersion ${require('./package.json').version}\nDer Bot läuft als ${bot.user.tag}. Dieses Fenster offen lassen.`);
  let ok = true; for (const g of bot.guilds.cache.values()) ok = await register(g) && ok;
  // die alten, überall gültigen Befehle weg, sonst stehen sie doppelt da
  if (ok) await bot.application.commands.set([]).catch(e => console.error('Alte Befehle:', e.message));
  if (!bot.guilds.cache.size) console.log(`\nEr ist noch auf keinem Server. Öffne diesen Link, um ihn einzuladen:\n${invite(bot.user.id)}\n`);
  else for (const g of bot.guilds.cache.values()) if (g.members.me?.permissions.missing(NEEDS).length) console.log(`\nAuf ${g.name} fehlen dem Bot noch Rechte. Öffne diesen Link, wähl den Server aus und drück Autorisieren:\n${invite(bot.user.id)}\n`);
  process.send?.('ready');
  const tasks = async () => { for (const g of bot.guilds.cache.values()) await runTasks(g); };
  await tasks(); setInterval(tasks, 60000);
  if (bot.guilds.cache.size) console.log('Server: ' + bot.guilds.cache.map(g => g.name).join(', '));
});
bot.on(Events.GuildCreate, async g => { await register(g); console.log(`Eingeladen auf: ${g.name}. Jetzt dort /setup welcome und /setup tickets eingeben.`); });
bot.on(Events.GuildMemberAdd, m => onJoin(m).catch(e => console.error('Willkommensnachricht ging nicht:', e.message)));
bot.on(Events.GuildMemberUpdate, (a, b) => Promise.resolve(onUpdate(a, b)).catch(e => console.error('Member-Rolle ging nicht:', e.message)));
bot.on(Events.InteractionCreate, onInteraction);
bot.on(Events.Error, e => console.error('Verbindung:', e.message));
bot.login(token).catch(e => {
  if (/disallowed intents/i.test(e.message)) console.error('\nBitte im Discord Developer Portal unter "Bot" den Schalter "Server Members Intent" anmachen, speichern und nochmal starten.');
  else if (e.code === 'TokenInvalid' || /invalid token/i.test(e.message)) { console.error('\nDer Token stimmt nicht (mehr). Beim nächsten Start wirst du nach dem neuen gefragt.'); if (!process.env.DISCORD_TOKEN) fs.rmSync(file, { force: true }); }
  else console.error('\nAnmelden ging nicht:', e.message);
  process.exit(1);
});
