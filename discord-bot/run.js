// Startet den Bot, holt neue Versionen von GitHub und geht zur alten zurück, wenn eine neue nicht läuft.
const { spawn, spawnSync } = require('child_process'), crypto = require('crypto'), fs = require('fs'), path = require('path');
const URL_ = process.env.BOT_UPDATE_URL || 'https://raw.githubusercontent.com/SleepyZeroo/Combat-Client/main/discord-bot/';
const EVERY = +process.env.BOT_UPDATE_MS || 120000, PROOF = +process.env.BOT_PROOF_MS || 60000;
const at = (...p) => path.join(__dirname, ...p), BACK = at('.alt'), NEXT = at('.neu'), BAD = at('.kaputt');
const NAME = /^[A-Za-z][A-Za-z0-9_-]*\.(js|json|png|txt|command)$/, OWN = ['token.txt', 'settings.json', 'license-key.pem'];
const version = () => JSON.parse(fs.readFileSync(at('package.json'), 'utf8')).version;
const newer = (a, b) => { a = a.split('.').map(Number); b = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i]; return false; };
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
let child, stopping = false, swapping = false, busy = false, proof;

function start() {
  child = spawn(process.execPath, [at('bot.js')], { cwd: __dirname, stdio: ['inherit', 'inherit', 'inherit', 'ipc'] });
  child.on('message', m => { if (m === 'ready' && proof) proof(true); });
  child.on('exit', code => { if (proof) return proof(false); if (stopping || swapping) return; if (code === 1) process.exit(1); console.log('Der Bot ist abgestürzt und startet neu ...'); setTimeout(start, 5000); });
}
const stop = () => new Promise(done => { if (!child || child.exitCode !== null || child.signalCode) return done(); child.once('exit', done); child.kill(); });
/** Startet und wartet, ob er sich bei Discord anmeldet. */
const proves = () => new Promise(done => { const t = setTimeout(() => proof(false), PROOF); proof = ok => { clearTimeout(t); proof = null; done(ok); }; start(); });
const install = () => spawnSync('npm', ['install', '--omit=dev', '--no-audit', '--no-fund'], { cwd: __dirname, stdio: 'inherit' }).status === 0;
const get = async name => { const r = await fetch(URL_ + name, { signal: AbortSignal.timeout(30000), cache: 'no-store' }); if (!r.ok) throw Error(`${name}: ${r.status}`); return Buffer.from(await r.arrayBuffer()); };

async function check() {
  if (busy || stopping) return; busy = true;
  try {
    const m = JSON.parse(await get('update.json')), old = version();
    if (!/^\d+\.\d+\.\d+$/.test(m.version) || !newer(m.version, old) || fs.existsSync(BAD) && fs.readFileSync(BAD, 'utf8') === m.version) return;
    const names = Object.keys(m.files); if (!names.includes('package.json') || !names.includes('bot.js') || names.some(n => !NAME.test(n) || OWN.includes(n))) throw Error('unerwartete Dateien');
    fs.rmSync(NEXT, { recursive: true, force: true }); fs.mkdirSync(NEXT);
    // Alles erst zur Seite legen und prüfen. Passt eine Datei noch nicht, hat GitHub sie noch nicht überall: nächstes Mal.
    for (const n of names) { const b = await get(`${n}?v=${m.version}`); if (sha(b) !== m.files[n]) return; fs.writeFileSync(path.join(NEXT, n), b, { mode: n.endsWith('.command') ? 0o755 : 0o644 }); }
    for (const n of names) if (n.endsWith('.js') && spawnSync(process.execPath, ['--check', path.join(NEXT, n)]).status !== 0) throw Error(`${n} ist fehlerhaft`);
    console.log(`\nNeue Version ${m.version} wird eingespielt ...`);
    fs.rmSync(BACK, { recursive: true, force: true }); fs.mkdirSync(BACK);
    const had = names.filter(n => fs.existsSync(at(n))); for (const n of had) fs.copyFileSync(at(n), path.join(BACK, n));
    const deps = f => JSON.stringify(JSON.parse(fs.readFileSync(f, 'utf8')).dependencies), other = deps(at('package.json')) !== deps(path.join(NEXT, 'package.json'));
    const self = sha(fs.readFileSync(at('run.js')));
    swapping = true; await stop();
    for (const n of names) fs.renameSync(path.join(NEXT, n), at(n));
    const good = (!other || install()) && await proves();
    if (!good && !stopping) {
      console.log(`Version ${m.version} läuft nicht, zurück zu ${old}.`); fs.writeFileSync(BAD, m.version); await stop();
      for (const n of names) had.includes(n) ? fs.copyFileSync(path.join(BACK, n), at(n)) : fs.rmSync(at(n), { force: true });
      if (other) install(); start();
    } else if (good && sha(fs.readFileSync(at('run.js'))) !== self) { await stop(); process.exit(75); } // start.command startet mich neu
    swapping = false;
  } catch (e) { swapping = false; if (process.env.BOT_UPDATE_LOG) console.error('Update:', e.message); }
  finally { busy = false; fs.rmSync(NEXT, { recursive: true, force: true }); }
}
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, async () => { stopping = true; await stop(); process.exit(0); });
start(); setTimeout(check, Math.min(EVERY, 15000)); setInterval(check, EVERY);
