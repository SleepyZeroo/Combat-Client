// Einmalige Aufgaben. Jede läuft auf jedem Server genau einmal. Was nicht geht, wird jede Minute nochmal versucht.
// { id: 'eindeutiger-name', run: async (guild, bot) => { ... } }
const { ChannelType } = require('discord.js');

module.exports = [
  // das Event mit dem Text ohne Preis: ändern, wenn es noch da ist, sonst neu anlegen
  { id: 'release-event-2', run: async (g, { settings, release }) => {
    const all = (await g.channels.fetch()).filter(c => c && [ChannelType.GuildText, ChannelType.GuildAnnouncement].includes(c.type)), byId = id => id && all.get(id);
    const ch = byId(settings.release?.channel) ?? all.find(c => /announce|ank(ü|ue)ndig|news|release|update/i.test(c.name)) ?? byId(settings.purchase?.channel) ?? byId(settings.welcome);
    if (!ch) throw Error('Ich weiß nicht, in welchen Channel. Bitte /setup release benutzen.');
    const said = await release(g, settings, ch, true); if (!settings.release?.message) throw Error(said);
    console.log(`Das Release-Event steht, die Nachricht ist in #${ch.name}.`);
  } },
  { id: 'info-1', run: async (g, { settings, info }) => {
    if (settings.info) return; // schon mit /setup info gemacht
    const all = [...(await g.channels.fetch()).values()].filter(c => c && [ChannelType.GuildText, ChannelType.GuildAnnouncement].includes(c.type));
    const ch = all.find(c => { const n = c.name.normalize('NFKD').toLowerCase(); return /info|about/.test(n) && n.includes('client'); });
    if (!ch) throw Error('Ich finde keinen Info-Channel für den Client. Bitte in Discord /setup info eingeben.');
    const said = await info(g, settings, ch); if (!settings.info) throw Error(said);
    console.log(`Die Infos über den Client stehen in #${ch.name}.`);
  } },
  // geänderte Einleitung: die Nachricht wird bearbeitet, nichts wird neu geschickt
  { id: 'info-text-1', run: async (g, { settings, page }) => {
    const s = settings.info; if (!s) throw Error('Wartet noch auf /setup info.');
    const m = await (await g.channels.fetch(s.channel)).messages.fetch(s.messages[0]); await m.edit(page(require('./texts').info[0]));
  } },
  // Member-Rolle und Rechte, der Bericht geht als private Nachricht an den Besitzer
  { id: 'rechte-1', run: async (g, { settings, save }) => {
    const perms = require('./perms'), parts = await perms.apply(g, settings, save);
    await (await g.fetchOwner()).send({ content: `Bericht zu den Rechten auf **${g.name}**`, embeds: perms.report(parts) }).then(() => console.log('Rechte eingestellt, der Bericht ist bei dir in den Direktnachrichten.'),
      () => console.log('Rechte eingestellt. Für den Bericht bitte /setup permissions eingeben.'));
  } },
  // was seit dem ersten Mal unten dazugekommen ist, ohne den Rest nochmal zu schicken
  { id: 'info-mehr-1', run: async (g, { settings, save, page }) => {
    const s = settings.info; if (!s) throw Error('Wartet noch auf /setup info.');
    const ch = await g.channels.fetch(s.channel), all = require('./texts').info;
    while (s.messages.length < all.length) { s.messages.push((await ch.send(page(all[s.messages.length]))).id); save(); }
  } },
  { id: 'free-trial-1', run: async (g, { settings, trial }) => {
    if (settings.trial) return; // schon mit /setup trial gemacht
    const { norm, lock } = require('./perms'), ch = (await g.channels.fetch()).find(c => c && c.type === ChannelType.GuildText && norm(c.name).includes('trial') && !/^ticket /.test(c.topic ?? ''));
    if (!ch) throw Error('Ich finde den Channel „Free Trial“ nicht. Bitte in Discord /setup trial eingeben.');
    // der Channel ist neu: wie alles unter Gravity Client nur lesen und Knöpfe drücken
    await lock(g, ch, settings.member).catch(e => console.error('Free Trial ließ sich nicht auf „nur lesen“ stellen:', e.message));
    const said = await trial(g, settings, ch); if (!settings.trial) throw Error(said);
    console.log(`Die Free-Trial-Nachricht steht in #${ch.name}.`);
  } },
  // 24 neue Module: Einleitung und die Liste „Mods“ werden bearbeitet, nichts wird neu geschickt
  { id: 'info-mods-1', run: async (g, { settings, page }) => {
    const s = settings.info; if (!s) throw Error('Wartet noch auf /setup info.');
    const ch = await g.channels.fetch(s.channel), all = require('./texts').info;
    for (const n of [0, all.findIndex(p => p.title.includes('Mods'))]) await (await ch.messages.fetch(s.messages[n])).edit(page(all[n]));
  } },
  // die Kategorie „Styles“ kommt vor den Schluss: alle Nachrichten bekommen ihren neuen Text, nur die letzte ist neu
  { id: 'info-styles-1', run: async (g, { settings, save, page }) => {
    const s = settings.info; if (!s) throw Error('Wartet noch auf /setup info.');
    const ch = await g.channels.fetch(s.channel), all = require('./texts').info;
    for (const n of [0, 1, 5, 6]) if (s.messages[n]) await (await ch.messages.fetch(s.messages[n])).edit(page(all[n]));
    while (s.messages.length < all.length) { s.messages.push((await ch.send(page(all[s.messages.length]))).id); save(); }
  } },
  // Release eine Woche früher: Event und angepinnte Nachricht bekommen das neue Datum, die Hinweise erneuern sich von selbst
  { id: 'release-datum-8-januar', run: async (g, { settings, release }) => {
    const s = settings.release; if (!s) throw Error('Wartet noch auf das Release-Event.');
    const said = await release(g, settings, await g.channels.fetch(s.channel), true); if (!/changed|planned/.test(said)) throw Error(said);
    console.log('Das Release ist jetzt am 8. Januar um 18 Uhr.');
  } },
  // neuer Preis (1B): die Kauf-Nachricht wird bearbeitet, der Knopf bleibt wie er ist
  { id: 'preis-1b', run: async (g, { settings, purchase }) => {
    const s = settings.purchase; if (!s) return; // kommt mit /setup purchase gleich richtig
    await (await (await g.channels.fetch(s.channel)).messages.fetch(s.message)).edit({ embeds: [purchase()] });
    console.log('Der neue Preis steht in der Kauf-Nachricht.');
  } },
  // alle 105 Module von Client 0.9.58: jede Nachricht bekommt ihren neuen Text. Fehlt eine, kommt alles neu.
  { id: 'info-client-0.9.58', run: async (g, { settings, save, info, page }) => {
    const s = settings.info; if (!s) return; // kommt mit /setup info gleich richtig
    const ch = await g.channels.fetch(s.channel), all = require('./texts').info;
    try { for (let n = 0; n < s.messages.length; n++) await (await ch.messages.fetch(s.messages[n])).edit(page(all[n])); }
    catch (e) { if (e.code !== 10008) throw e; const said = await info(g, settings, ch); if (settings.info === s) throw Error(said); }
    while (settings.info.messages.length < all.length) { settings.info.messages.push((await ch.send(page(all[settings.info.messages.length]))).id); save(); }
    console.log(`Die Infos über den Client in #${ch.name} sind aktuell.`);
  } },
  // Ankündigung: 1B auf Donut und 10 % Rabatt pro Einladung. Ohne @everyone.
  { id: 'ankuendigung-rabatt-1', run: async (g, { settings, page }) => {
    const T = require('./texts'), { norm } = require('./perms'), at = Math.floor(Date.parse(T.release.start) / 1000);
    const all = (await g.channels.fetch()).filter(c => c && [ChannelType.GuildText, ChannelType.GuildAnnouncement].includes(c.type));
    const ch = all.find(c => /announce|ank(ü|u|ue)ndig/i.test(norm(c.name)) && !/^ticket /.test(c.topic ?? '')) ?? all.get(settings.release?.channel);
    if (!ch) throw Error('Ich finde keinen Announcement-Channel.');
    const text = T.announcement.text.replace('{date}', `<t:${at}:F>`).replace('{countdown}', `<t:${at}:R>`);
    await ch.send(page({ title: T.announcement.title, text }));
    console.log(`Die Ankündigung steht in #${ch.name}.`);
  } },
  // Auto Mace ist neu, Spear Mace Double Tap verbessert: Einleitung und Combat werden bearbeitet
  { id: 'info-client-0.9.59', run: async (g, { settings, page }) => {
    const s = settings.info; if (!s) return;
    const ch = await g.channels.fetch(s.channel), all = require('./texts').info;
    for (const n of [0, 1]) await (await ch.messages.fetch(s.messages[n])).edit(page(all[n]));
  } },
];
