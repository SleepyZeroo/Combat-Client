// Einmalige Aufgaben. Jede läuft auf jedem Server genau einmal. Was nicht geht, wird jede Minute nochmal versucht.
// { id: 'eindeutiger-name', run: async (guild, bot) => { ... } }
const { ChannelType } = require('discord.js');
const NEWS = /announce|ank(ü|ue)ndig|news|release|update/i;

module.exports = [
  { id: 'release-event', run: async (g, { settings, release }) => {
    if (settings.release?.message) return; // schon mit /setup release gemacht
    const all = [...(await g.channels.fetch()).values()].filter(c => c && [ChannelType.GuildText, ChannelType.GuildAnnouncement].includes(c.type));
    const ch = all.find(c => NEWS.test(c.name)) ?? all.find(c => c.id === settings.purchase?.channel) ?? all.find(c => c.id === settings.welcome);
    if (!ch) throw Error('Ich weiß nicht, in welchen Channel. Bitte /setup release benutzen.');
    const said = await release(g, settings, ch);
    if (!settings.release?.message) throw Error(said);
    console.log(`Das Release-Event ist angelegt, die Nachricht steht in #${ch.name}.`);
  } },
];
