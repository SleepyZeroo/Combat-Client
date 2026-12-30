// Einmalige Aufgaben. Jede läuft auf jedem Server genau einmal. Was nicht geht, wird jede Minute nochmal versucht.
// { id: 'eindeutiger-name', run: async (guild, bot) => { ... } }
const { ChannelType } = require('discord.js');

module.exports = [
  // nur das Event und die Nachricht, die der Bot selbst angelegt hat
  { id: 'release-event-weg', run: async (g, { settings, save, gone }) => {
    const r = settings.release; if (!r) return;
    const ev = r.event && await g.scheduledEvents.fetch(r.event).catch(e => { if (e.code === 10070) return null; throw e; });
    if (ev) await ev.delete();
    if (r.message) await gone(g, r);
    delete settings.release; save(); console.log('Das Event vom Bot ist wieder weg.');
  } },
  { id: 'info-1', run: async (g, { settings, info }) => {
    if (settings.info) return; // schon mit /setup info gemacht
    const all = [...(await g.channels.fetch()).values()].filter(c => c && [ChannelType.GuildText, ChannelType.GuildAnnouncement].includes(c.type));
    const ch = all.find(c => { const n = c.name.normalize('NFKD').toLowerCase(); return /info|about/.test(n) && n.includes('client'); });
    if (!ch) throw Error('Ich finde keinen Info-Channel für den Client. Bitte in Discord /setup info eingeben.');
    const said = await info(g, settings, ch); if (!settings.info) throw Error(said);
    console.log(`Die Infos über den Client stehen in #${ch.name}.`);
  } },
];
