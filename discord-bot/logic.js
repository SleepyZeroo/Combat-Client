const { ActionRowBuilder, AttachmentBuilder, ButtonBuilder, ButtonStyle, ChannelType, EmbedBuilder, GuildScheduledEventEntityType, GuildScheduledEventPrivacyLevel, MessageFlags, PermissionFlagsBits: P, SlashCommandBuilder, SystemChannelFlagsBitField, PermissionsBitField } = require('discord.js');
const fs = require('fs'), path = require('path');
const texts = require('./texts'), perms = require('./perms'), lic = require('./license');

const FILE = process.env.BOT_DATA || path.join(__dirname, 'settings.json');
let data = {};
try { data = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') { console.error('settings.json ist kaputt und wurde als settings.kaputt.json gesichert.'); fs.renameSync(FILE, FILE.replace(/\.json$/, '.kaputt.json')); } }
const settings = id => data[id] ??= {};
const save = () => { fs.writeFileSync(FILE + '.tmp', JSON.stringify(data, null, 2)); fs.renameSync(FILE + '.tmp', FILE); };

const NEEDS = [P.ViewChannel, P.SendMessages, P.EmbedLinks, P.AttachFiles, P.ReadMessageHistory, P.ManageChannels, P.ManageRoles, P.ManageGuild, P.CreateEvents, P.ManageEvents, P.PinMessages];
const invite = id => `https://discord.com/oauth2/authorize?client_id=${id}&scope=bot+applications.commands&permissions=${new PermissionsBitField(NEEDS).bitfield}`;
const TALK = [P.ViewChannel, P.SendMessages, P.ReadMessageHistory, P.AttachFiles, P.EmbedLinks];
const quiet = content => ({ content, flags: MessageFlags.Ephemeral });
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (all, k) => v[k] ?? all);
const embed = (title, text) => new EmbedBuilder().setColor(texts.color).setTitle(title).setDescription(text);
const row = (...b) => new ActionRowBuilder().addComponents(...b);
const button = (id, label, style, emoji) => { const b = new ButtonBuilder().setCustomId(id).setLabel(label).setStyle(style); return emoji ? b.setEmoji(emoji) : b; };

const commands = [new SlashCommandBuilder().setName('setup').setDescription('Set up the bot').setDefaultMemberPermissions(P.ManageGuild).setContexts(0)
  .addSubcommand(s => s.setName('welcome').setDescription('Greets new members in this channel and stops the greeting in the chat').addChannelOption(o => o.setName('channel').setDescription('The welcome channel').addChannelTypes(ChannelType.GuildText).setRequired(true)))
  .addSubcommand(s => s.setName('tickets').setDescription('Puts the ticket message with both buttons into this channel')
    .addChannelOption(o => o.setName('channel').setDescription('Where people open tickets').addChannelTypes(ChannelType.GuildText).setRequired(true))
    .addRoleOption(o => o.setName('team').setDescription('Who may see and answer all tickets').setRequired(true)))
  .addSubcommand(s => s.setName('purchase').setDescription('Puts the message about buying the client into this channel').addChannelOption(o => o.setName('channel').setDescription('The purchase channel').addChannelTypes(ChannelType.GuildText).setRequired(true)))
  .addSubcommand(s => s.setName('info').setDescription('Puts the infos about the client and all modules into this channel').addChannelOption(o => o.setName('channel').setDescription('The info channel').addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement).setRequired(true)))
  .addSubcommand(s => s.setName('release').setDescription('Creates the release event and pins a message about it in this channel').addChannelOption(o => o.setName('channel').setDescription('Where the pinned message goes').addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement).setRequired(true)))
  .addSubcommand(s => s.setName('permissions').setDescription('Member role for everybody and the rights in all channels, with a report'))
  .addSubcommand(s => s.setName('trial').setDescription('Puts the message about the free trial into this channel').addChannelOption(o => o.setName('channel').setDescription('The free trial channel').addChannelTypes(ChannelType.GuildText).setRequired(true)))
  .addSubcommand(s => s.setName('test').setDescription('Sends the welcome message for yourself, to see how it looks')),
  new SlashCommandBuilder().setName('license').setDescription('Give someone the client with a license').setDefaultMemberPermissions(P.ManageGuild).setContexts(0)
    .addSubcommand(s => s.setName('full').setDescription('A full license and the client for a buyer').addStringOption(o => o.setName('name').setDescription('Their Minecraft name').setRequired(true)))
    .addSubcommand(s => s.setName('trial').setDescription('A 1-day trial license and the client').addStringOption(o => o.setName('name').setDescription('Their Minecraft name').setRequired(true)))].map(c => c.toJSON());

function welcome(member) {
  const v = { user: `<@${member.id}>`, name: member.displayName, server: member.guild.name, count: member.guild.memberCount };
  return { content: v.user, embeds: [embed(fill(texts.welcome.title, v), fill(texts.welcome.text, v)).setThumbnail(member.displayAvatarURL({ size: 256 }))], allowedMentions: { users: [member.id] } };
}
async function onJoin(member) {
  await perms.give(member, settings(member.guild.id).member).catch(e => console.error('Member-Rolle ging nicht:', e.message));
  await greet(member);
}
/** Somebody has just accepted the rules. */
const onUpdate = (was, now) => was.pending && !now.pending ? perms.give(now, settings(now.guild.id).member) : null;
async function greet(member) {
  const id = settings(member.guild.id).welcome; if (!id) return;
  const ch = await member.guild.channels.fetch(id).catch(() => null);
  if (!ch) return console.error('Den Welcome-Channel gibt es nicht mehr. Bitte /setup welcome nochmal machen.');
  await ch.send(welcome(member));
}

/** What the bot may not do in this channel, in words, or null. */
function missing(guild, channel) {
  const no = guild.members.me.permissionsIn(channel).missing([P.ViewChannel, P.SendMessages, P.EmbedLinks]);
  return no.length ? `I am not allowed to write in ${channel}. Missing: ${no.join(', ')}` : null;
}

/** Nobody can buy before the release. */
const released = () => Date.now() >= Date.parse(texts.release.start);
const dates = () => { const at = Math.floor(Date.parse(texts.release.start) / 1000); return { date: `<t:${at}:F>`, countdown: `<t:${at}:R>` }; };
const ticketButton = k => { const t = texts.tickets[k], shut = t.locked && !released(); return button(`open:${k}`, shut ? `${t.button} (soon)` : t.button, shut || k === 'support' && released() ? ButtonStyle.Secondary : ButtonStyle.Success, t.emoji).setDisabled(!!shut); };
const panelRow = () => row(...Object.keys(texts.tickets).filter(k => !texts.tickets[k].own).map(ticketButton));
/** Brings buttons and notices in line with the release date. Does nothing while they are. */
async function sale(g) {
  const s = settings(g.id), on = released(), start = texts.release.start;
  const places = [[s.panel, panelRow, 'notice', texts.soon.title, texts.soon.text], [s.purchase, () => row(ticketButton('buy'))], [s.trial, () => row(ticketButton('trial')), 'trialNotice', texts.trial.soonTitle, texts.trial.soonText]].filter(p => p[0]);
  const now = [on, start, ...places.map(p => p[0].message)].join(' '); if (!places.length || s.sale === now) return;
  for (const [where, comps, key, title, text] of places) {
    const ch = await g.channels.fetch(where.channel).catch(e => { if (e.code === 10003) return null; throw e; }); if (!ch) continue;
    const m = await ch.messages.fetch(where.message).catch(e => { if (e.code === 10008) return null; throw e; });
    if (m) await m.edit({ components: [comps()] });
    if (!key) continue;
    const old = s[key], about = `${start} ${where.message}`;
    if (!on && old && old.channel === ch.id && (old.about ?? about) === about) { old.about = about; continue; }
    s[key] = undefined;
    if (!on) s[key] = { channel: ch.id, about, message: (await ch.send({ embeds: [embed(title, fill(text, dates())).setColor(0xFFB020)] })).id };
    save(); await gone(g, old);
  }
  s.sale = now; save();
}
/** The message about the free trial, which stays after the release. */
async function trial(g, s, ch) {
  const no = missing(g, ch); if (no) return no;
  if (!s.team) return 'Please do /setup tickets first, the button opens a ticket.';
  const old = s.trial, msg = await ch.send({ embeds: [embed(texts.trial.title, texts.trial.text)], components: [row(ticketButton('trial'))] });
  s.trial = { channel: ch.id, message: msg.id }; save(); await gone(g, old); await sale(g);
  return `The free trial message is in ${ch}.`;
}

const purchase = () => { const p = texts.purchase; return embed(p.title, p.text).addFields(p.blocks.map(([name, value]) => ({ name, value }))).setFooter({ text: p.footer }); };
async function setup(i) {
  const g = i.guild, s = settings(g.id), sub = i.options.getSubcommand();
  if (!i.memberPermissions.has(P.ManageGuild)) return i.reply(quiet('Only people who manage this server can do that.'));
  await i.deferReply({ flags: MessageFlags.Ephemeral });
  if (sub === 'welcome') {
    const ch = i.options.getChannel('channel'), no = missing(g, ch); if (no) return i.editReply(no);
    s.welcome = ch.id; save();
    // Discord's own "... just joined" in the chat
    let extra = '';
    try { await g.setSystemChannelFlags(new SystemChannelFlagsBitField(g.systemChannelFlags).add('SuppressJoinNotifications', 'SuppressJoinNotificationReplies')); extra = "\nDiscord's own join message in the chat is off now."; }
    catch { extra = "\nI could not turn off Discord's own join message. Do it by hand: Server Settings > System Messages."; }
    return i.editReply(`New members are now greeted in ${ch}.${extra}\nTry it with /setup test`);
  }
  if (sub === 'test') {
    if (!s.welcome) return i.editReply('Please do /setup welcome first.');
    await greet(i.member); return i.editReply('Done, have a look at the welcome channel.');
  }
  if (sub === 'release') return i.editReply(await release(g, s, i.options.getChannel('channel')));
  if (sub === 'permissions') return i.editReply({ embeds: perms.report(await perms.apply(g, s, save)) });
  if (sub === 'trial') return i.editReply(await trial(g, s, i.options.getChannel('channel')));
  if (sub === 'info') return i.editReply(await info(g, s, i.options.getChannel('channel')));
  if (sub === 'purchase') {
    const ch = i.options.getChannel('channel'), no = missing(g, ch); if (no) return i.editReply(no);
    if (!s.team) return i.editReply('Please do /setup tickets first, the buy button opens a ticket.');
    const old = s.purchase;
    const msg = await ch.send({ embeds: [purchase()], components: [row(ticketButton('buy'))] });
    s.purchase = { channel: ch.id, message: msg.id }; save(); await gone(g, old); await sale(g);
    return i.editReply(`The purchase message is in ${ch}.`);
  }
  const ch = i.options.getChannel('channel'), role = i.options.getRole('team'), no = missing(g, ch); if (no) return i.editReply(no);
  if (role.id === g.id) return i.editReply('Please choose a team role, not @everyone. Otherwise everybody could read all tickets.');
  let cat = s.category && await g.channels.fetch(s.category).catch(() => null);
  if (!cat) cat = await g.channels.create({ name: 'Tickets', type: ChannelType.GuildCategory, permissionOverwrites: access(g, role.id) });
  const old = s.panel; s.team = role.id; s.category = cat.id;
  const msg = await ch.send({ embeds: [embed(texts.panel.title, texts.panel.text)], components: [panelRow()] });
  s.panel = { channel: ch.id, message: msg.id }; save(); await sale(g);
  await gone(g, old);
  return i.editReply(`The ticket message is in ${ch}. ${role} can see and answer all tickets.`);
}

const page = p => ({ embeds: [embed(p.title, p.text ?? p.modules.map(([name, what]) => `**${name}**\n${what}`).join('\n\n'))] });
/** One message for the introduction and one for each category. A second time they replace the old ones. */
async function info(g, s, ch) {
  const no = missing(g, ch); if (no) return no;
  const old = s.info, sent = [];
  try { for (const p of texts.info) sent.push((await ch.send(page(p))).id); }
  catch (e) { for (const id of sent) await gone(g, { channel: ch.id, message: id }); throw e; } // all or nothing
  s.info = { channel: ch.id, messages: sent }; save();
  for (const id of old?.messages ?? []) await gone(g, { channel: old.channel, message: id });
  return `The infos about the client are in ${ch}.`;
}
/** The event that Discord shows above the channels, and a pinned message with a countdown. A second time both are renewed, never doubled. */
async function release(g, s, ch, keep) {
  const no = missing(g, ch); if (no) return no;
  const lacks = [...g.members.me.permissions.missing([P.CreateEvents, P.ManageEvents]), ...g.members.me.permissionsIn(ch).missing([P.PinMessages])];
  if (lacks.length) return `I still need these permissions: ${lacks.join(', ')}.\nOpen this link, choose this server and press Authorize, then do the command again:\n${invite(g.client.user.id)}`;
  const r = texts.release, start = new Date(r.start), end = new Date(r.end), at = Math.floor(start / 1000), old = s.release;
  if (start <= new Date()) return 'The release date in texts.js is in the past.';
  const what = { name: r.name, description: r.event, scheduledStartTime: start, scheduledEndTime: end, privacyLevel: GuildScheduledEventPrivacyLevel.GuildOnly, entityType: GuildScheduledEventEntityType.External, entityMetadata: { location: r.place }, image: path.join(__dirname, 'event.png') };
  let ev = old && await g.scheduledEvents.fetch(old.event).catch(() => null);
  ev = ev ? await ev.edit(what) : await g.scheduledEvents.create(what);
  s.release = { ...old, event: ev.id }; save();
  const v = { date: `<t:${at}:F>`, countdown: `<t:${at}:R>` };
  const text = { content: `https://discord.com/events/${g.id}/${ev.id}`, embeds: [embed(r.title, fill(r.text, v)).setImage('attachment://event.png')], files: [path.join(__dirname, 'event.png')] };
  // the pinned message stays where it is and only gets the new text and date
  if (keep && old?.message && ev.id === old.event) {
    const m = await g.channels.fetch(old.channel).then(c => c.messages.fetch(old.message)).catch(e => { if (e.code === 10003 || e.code === 10008) return null; throw e; });
    if (m) { await m.edit({ ...text, attachments: [] }); return 'The event and its message are changed.'; }
  }
  const msg = await ch.send(text);
  s.release = { event: ev.id, channel: ch.id, message: msg.id }; save();
  await msg.pin(); if (old?.message) await gone(g, old);
  return `The event **${r.name}** is planned for ${v.date} and the message in ${ch} is pinned.`;
}
/** Takes the message of an earlier setup away. */
const gone = (g, old) => old && g.channels.fetch(old.channel).then(c => c?.messages.delete(old.message)).catch(() => {});
const access = (g, team, user) => [
  { id: g.id, deny: [P.ViewChannel] },
  { id: g.client.user.id, allow: [...TALK, P.ManageChannels] },
  { id: team, allow: TALK },
  ...(user ? [{ id: user, allow: TALK }] : []),
];
const TOPIC = /^ticket (\d+) (\w+) (open|closed)$/;
const ticket = ch => { const m = TOPIC.exec(ch?.topic ?? ''); return m && { user: m[1], kind: m[2], open: m[3] === 'open' }; };
const busy = new Set();

async function open(i, kind) {
  const g = i.guild, s = settings(g.id), t = texts.tickets[kind], key = `${g.id}:${i.user.id}:${kind}`;
  if (!t || !s.team) return i.reply(quiet('Tickets are not set up yet.'));
  // whoever still sees an old button
  if (t?.locked && !released()) return i.reply(quiet(fill(texts.soon.answer, dates())));
  if (busy.has(key)) return i.reply(quiet('One moment, your ticket is being created.'));
  busy.add(key);
  try {
    await i.deferReply({ flags: MessageFlags.Ephemeral });
    const all = await g.channels.fetch(), have = all.find(c => { const x = ticket(c); return x && x.open && x.user === i.user.id && x.kind === kind; });
    if (have) return await i.editReply(`You already have an open ticket: ${have}`);
    const name = `${t.channel}-${i.user.username}`.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 90);
    const ch = await g.channels.create({ name, type: ChannelType.GuildText, parent: all.get(s.category) ? s.category : null, topic: `ticket ${i.user.id} ${kind} open`, permissionOverwrites: access(g, s.team, i.user.id) });
    await ch.send({ content: `<@${i.user.id}> <@&${s.team}>`, embeds: [embed(t.title, fill(t.text, { user: `<@${i.user.id}>`, name: i.user.username, server: g.name }))], components: [row(button('close', 'Close ticket', ButtonStyle.Danger, '🔒'))], allowedMentions: { users: [i.user.id], roles: [s.team] } });
    await i.editReply(`Your ticket is ready: ${ch}`);
  } finally { busy.delete(key); }
}

const inTeam = i => i.member.roles.cache.has(settings(i.guild.id).team) || i.memberPermissions.has(P.ManageGuild);
/** Closing only takes the customer out. Nothing is lost until somebody of the team deletes the channel. */
async function close(i) {
  const t = ticket(i.channel); if (!t) return i.reply(quiet('This is not a ticket.'));
  if (i.user.id !== t.user && !inTeam(i)) return i.reply(quiet('Only you or our team can close this ticket.'));
  if (!t.open) return i.reply(quiet('This ticket is already closed.'));
  await i.reply({ content: 'Close this ticket?', flags: MessageFlags.Ephemeral, components: [row(button('close-yes', 'Yes, close it', ButtonStyle.Danger))] });
}
async function closeYes(i) {
  const t = ticket(i.channel); if (!t || !t.open || i.user.id !== t.user && !inTeam(i)) return i.reply(quiet('This ticket is already closed.'));
  await i.deferUpdate();
  await i.channel.edit({ name: `closed-${i.channel.name}`.slice(0, 100), topic: `ticket ${t.user} ${t.kind} closed`, permissionOverwrites: access(i.guild, settings(i.guild.id).team) });
  await i.channel.send({ embeds: [embed('Ticket closed', `Closed by <@${i.user.id}>. Only the team can still see this channel.`)], components: [row(button('delete', 'Delete channel', ButtonStyle.Danger, '🗑️'))], allowedMentions: { parse: [] } });
}
async function remove(i) {
  const t = ticket(i.channel); if (!t || t.open) return i.reply(quiet('Close the ticket first.'));
  if (!inTeam(i)) return i.reply(quiet('Only the team can delete tickets.'));
  await i.reply(quiet('Deleting ...')); await i.channel.delete();
}

async function license(i) {
  const g = i.guild, s = settings(g.id), kind = i.options.getSubcommand(), name = i.options.getString('name').trim();
  if (!i.memberPermissions.has(P.ManageGuild)) return i.reply(quiet('Only people who manage this server can do that.'));
  if (!lic.valid(name)) return i.reply(quiet(texts.license.badName));
  if (!lic.hasKey()) return i.reply(quiet(texts.license.missingKey));
  await i.deferReply({ flags: MessageFlags.Ephemeral });
  let client; try { client = await lic.client(); } catch (e) { return i.editReply('I could not download the client right now. Please try again in a moment. (' + e.message + ')'); }
  const expiry = kind === 'trial' ? Date.now() + 24 * 3600 * 1000 : 0, code = lic.code(name, kind, expiry);
  const v = { name, version: client.version };
  const text = (kind === 'trial' ? texts.license.trial : texts.license.full).replace(/\{name\}/g, name)
    + '\n\n' + texts.license.steps + '\n\n**' + texts.license.codeTitle + '**\n```\n' + code + '\n```';
  const em = embed(texts.license.title, text).setFooter({ text: texts.license.footer });
  const file = new AttachmentBuilder(client.jar, { name: `gravity-client-${client.version}.jar` });
  const t = ticket(i.channel), ping = t ? `<@${t.user}>` : '';
  const msg = await i.channel.send({ content: ping, embeds: [em], files: [file], allowedMentions: { users: t ? [t.user] : [] } });
  (s.licenses ??= []).push({ name: name.toLowerCase(), kind, when: Date.now(), by: i.user.id }); save();
  return i.editReply(texts.license.done.replace('{name}', name).replace('{where}', `${i.channel}`) + (kind === 'trial' ? ' The trial runs out in 24 hours.' : ''));
}

async function onInteraction(i) {
  try {
    if (!i.inCachedGuild()) return;
    if (i.isChatInputCommand() && i.commandName === 'setup') return await setup(i);
    if (i.isChatInputCommand() && i.commandName === 'license') return await license(i);
    if (!i.isButton()) return;
    const [what, kind] = i.customId.split(':');
    if (what === 'open') await open(i, kind); else if (what === 'close') await close(i); else if (what === 'close-yes') await closeYes(i); else if (what === 'delete') await remove(i);
  } catch (e) {
    console.error('Fehler:', e.message);
    const msg = e.code === 50013 || e.code === 50001 ? 'I am missing a permission for that. Please move my role further up in Server Settings > Roles and check its rights.' : 'Something went wrong, please try again.';
    await (i.deferred || i.replied ? i.followUp(quiet(msg)) : i.reply(quiet(msg))).catch(() => {});
  }
}
/** One-time jobs that came with an update. What fails is tried again a minute later and only reported once. */
const told = new Map(); let working = false;
async function runTasks(g) {
  const s = settings(g.id); if (working) return; working = true;
  try {
  for (const t of require('./tasks')) if (!s.done?.includes(t.id)) try { await t.run(g, { settings: s, save, info, page, purchase, release, trial }); (s.done ??= []).push(t.id); save(); console.log(`Erledigt: ${t.id}`); } catch (e) { if (told.get(t.id) !== e.message) console.error(`Aufgabe ${t.id} geht noch nicht:`, e.message); told.set(t.id, e.message); }
    await sale(g).catch(e => { if (told.get('sale') !== e.message) console.error('Kauf-Sperre ging nicht:', e.message); told.set('sale', e.message); });
  } finally { working = false; }
}
module.exports = { runTasks, NEEDS, invite, commands, onJoin, onUpdate, onInteraction, settings, ticket };
