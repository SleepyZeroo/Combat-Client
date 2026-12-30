// Member-Rolle für alle und Rechte in den Channels.
const { ChannelType: T, PermissionFlagsBits: P, EmbedBuilder } = require('discord.js');
const norm = s => s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '');
const TEXT = [T.GuildText, T.GuildAnnouncement, T.GuildForum, T.GuildMedia], VOICE = [T.GuildVoice, T.GuildStageVoice];
const RISKY = [P.Administrator, P.ManageGuild, P.ManageRoles, P.ManageChannels, P.ManageMessages, P.KickMembers, P.BanMembers, P.MentionEveryone, P.ManageWebhooks, P.ModerateMembers];
const WRITE = { SendMessages: true, SendMessagesInThreads: true, ReadMessageHistory: true };
const LOCK = { SendMessages: false, SendMessagesInThreads: false, CreatePublicThreads: false, CreatePrivateThreads: false };

/** Which channel is meant by which name. Exact rules come before the category. */
function sort(all) {
  const text = all.filter(c => TEXT.includes(c.type)), voice = all.filter(c => VOICE.includes(c.type)), has = (l, ...w) => l.filter(c => w.some(x => norm(c.name).includes(x)));
  const cat = all.filter(c => c.type === T.GuildCategory && norm(c.name).includes('gravityclient'));
  const booster = has(all.filter(c => c.type !== T.GuildCategory), 'boost');
  const forum = has(text, 'suggestion', 'question').filter(c => !booster.includes(c)), read = has(text, 'welcome', 'announce').filter(c => !booster.includes(c));
  const free = text.filter(c => ![...booster, ...forum, ...read].includes(c) && !/^ticket /.test(c.topic ?? ''));
  let chat = free.filter(c => norm(c.name) === 'chat'); if (!chat.length) chat = free.filter(c => /chat|^general$/.test(norm(c.name)) && !/team|staff|admin|mod|vip|ticket|log/.test(norm(c.name)));
  const inCat = free.filter(c => cat.some(k => k.id === c.parentId) && !chat.includes(c));
  return { chat, forum, read, cat, inCat, booster, voice: has(voice, 'general1', 'general2').filter(c => !booster.includes(c)), rest: all.filter(c => c.type !== T.GuildCategory && ![...booster, ...forum, ...read, ...chat, ...inCat, ...has(voice, 'general1', 'general2')].includes(c) && (TEXT.includes(c.type) || VOICE.includes(c.type)) && !/^ticket /.test(c.topic ?? '')) };
}

/** Finds or makes the role. A role with real power is never handed to everybody. */
async function role(g, s) {
  const roles = await g.roles.fetch(); let r = s.member && roles.get(s.member) || roles.find(x => /^members?$/.test(norm(x.name)) && !x.managed);
  if (r && (r.permissions.any(RISKY) || !r.editable)) throw Error(`Die Rolle „${r.name}“ hat zu viele Rechte oder steht über mir. So gebe ich sie nicht jedem.`);
  return r ?? g.roles.create({ name: 'Member', permissions: [], reason: 'Für alle neuen Mitglieder' });
}
/** Whoever still has to accept the rules gets it afterwards, otherwise the role would skip them. */
async function give(m, id) { if (id && !m.user.bot && !m.pending && !m.roles.cache.has(id)) { await m.roles.add(id); return true; } return false; }

/** Read only and buttons. The bot itself must still be able to write. */
async function lock(g, c, member) {
  await c.permissionOverwrites.edit(g.client.user.id, { ViewChannel: true, SendMessages: true, EmbedLinks: true, AttachFiles: true });
  await c.permissionOverwrites.edit(g.id, LOCK);
  if (member && c.permissionOverwrites.cache.has(member)) await c.permissionOverwrites.edit(member, LOCK);
}

async function apply(g, s, save) {
  const say = [], bad = [], r = await role(g, s); s.member = r.id; save();
  const all = [...(await g.channels.fetch()).values()].filter(Boolean), l = sort(all);
  const before = {}; for (const c of [...l.chat, ...l.voice, ...l.forum, ...l.read, ...l.cat, ...l.inCat]) before[c.id] = c.permissionOverwrites.cache.map(o => ({ id: o.id, type: o.type, allow: o.allow.bitfield.toString(), deny: o.deny.bitfield.toString() }));
  s.before ??= before; save(); // the rights from before the very first time, to be able to go back
  const can = (c, ...p) => c.permissionsFor(r)?.has(p);
  const act = async (c, what, run, ok) => { try { await run(); const now = await g.channels.fetch(c.id, { force: true }); if (ok(now)) say.push(`✅ ${c} – ${what}`); else bad.push(`${c}: Eine andere Einstellung verhindert „${what}“.`); } catch (e) { bad.push(`${c}: ${e.code === 50013 || e.code === 50001 ? 'Mir fehlen Rechte dafür.' : e.message}`); } };
  for (const c of l.chat.length === 1 ? l.chat : []) await act(c, 'Member können schreiben', () => c.permissionOverwrites.edit(r.id, { ViewChannel: true, ...WRITE }), n => can(n, P.ViewChannel, P.SendMessages));
  for (const c of l.voice) await act(c, 'Member können joinen und sprechen', () => c.permissionOverwrites.edit(r.id, { ViewChannel: true, Connect: true, Speak: true }), n => can(n, P.ViewChannel, P.Connect, P.Speak));
  for (const c of l.forum) await act(c, 'Member können Beiträge erstellen und antworten', () => c.permissionOverwrites.edit(r.id, { ViewChannel: true, ...WRITE, CreatePublicThreads: true }), n => can(n, P.ViewChannel, P.SendMessages, P.SendMessagesInThreads));
  for (const c of [...l.cat, ...l.read, ...l.inCat]) await act(c, c.type === T.GuildCategory ? 'neue Channels darin sind nur zum Lesen' : 'nur lesen und Knöpfe drücken', () => lock(g, c, r.id), n => !can(n, P.SendMessages));

  if (l.chat.length !== 1) bad.push(l.chat.length ? `Mehrere Channels könnten dein Chat sein: ${l.chat.join(', ')}. Ich habe keinen geändert.` : 'Ich finde keinen Channel namens „chat“.');
  for (const n of ['1', '2']) if (!l.voice.some(c => norm(c.name).includes('general' + n))) bad.push(`Ich finde den Voice-Channel „General ${n}“ nicht.`);
  for (const [list, w, n] of [[l.forum, 'suggestion', 'Suggestions'], [l.forum, 'question', 'Questions'], [l.read, 'welcome', 'Welcome'], [l.read, 'announce', 'Announcements']]) if (!list.some(c => norm(c.name).includes(w))) bad.push(`Ich finde den Channel „${n}“ nicht.`);
  if (!l.cat.length) bad.push('Ich finde die Kategorie „Gravity Client“ nicht.');

  // only looked at, never changed
  const boost = g.roles.premiumSubscriberRole, look = [];
  for (const c of l.booster) {
    const v = VOICE.includes(c.type), use = v ? P.Connect : P.SendMessages, word = v ? 'joinen' : 'schreiben', m = can(c, P.ViewChannel, use), sees = can(c, P.ViewChannel);
    const b = boost && c.permissionsFor(boost)?.has([P.ViewChannel, use]);
    look.push(m ? `❌ ${c}: Hier können auch normale Member ${word}.` : boost && !b ? `❌ ${c}: Member können nicht ${word}, aber Booster auch nicht.` : `✅ ${c}: Member können nicht ${word}${sees ? ', den Channel aber sehen' : ' und sehen ihn nicht'}. ${boost ? `Booster können ${word}.` : 'Die Booster-Rolle legt Discord erst beim ersten Boost an, das kann ich also noch nicht prüfen.'}`);
  }
  if (!l.booster.length) look.push('Ich finde keinen Channel mit „boost“ im Namen.');
  const open = l.rest.filter(c => can(c, P.ViewChannel, VOICE.includes(c.type) ? P.Connect : P.SendMessages));

  let n = 0, fail = 0; for (const m of (await g.members.fetch()).values()) try { if (await give(m, r.id)) n++; } catch { fail++; }
  say.unshift(`✅ ${r} – bekommt ab jetzt jeder automatisch${n ? `, ${n} Leute, die schon da waren, haben sie auch bekommen` : ''}`); if (fail) bad.push(`${fail} Leuten konnte ich die Rolle nicht geben.`);
  return [['Eingestellt', say], ['Das ging nicht', bad], ['Booster-Chat geprüft (nichts geändert)', look], ['Nicht von dir genannt, hier können Member schreiben oder joinen (nichts geändert)', open.map(String)]].filter(x => x[1].length);
}
/** As embeds, never longer than Discord allows. */
const report = parts => parts.map(([title, lines]) => { let t = ''; for (const x of lines) { if (t.length + x.length > 1200) { t += '\n…'; break; } t += (t ? '\n' : '') + x; } return new EmbedBuilder().setColor(0x7C5CFF).setTitle(title).setDescription(t); });
module.exports = { apply, lock, report, give, sort, norm };
