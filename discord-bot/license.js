// Lizenzen signieren und den Client verschicken. Der geheime Schlüssel liegt nur hier, nie auf GitHub.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const KEY = process.env.LICENSE_KEY || path.join(__dirname, 'license-key.pem');
const JAR = process.env.CLIENT_JAR_URL || 'https://raw.githubusercontent.com/SleepyZeroo/Combat-Client/main/gravity-client.jar';
const INFO = process.env.CLIENT_INFO_URL || 'https://raw.githubusercontent.com/SleepyZeroo/Combat-Client/main/update.json';

function priv() { try { return crypto.createPrivateKey(fs.readFileSync(KEY)); } catch { return null; } }
function hasKey() { return fs.existsSync(KEY) && !!priv(); }

/** @param type 'full'|'trial'  @param expiry Millis, 0 = nie */
function code(name, type, expiry) {
  const nm = Buffer.from(name.toLowerCase(), 'utf8'), p = Buffer.alloc(10 + nm.length);
  p[0] = 1; p[1] = type === 'trial' ? 1 : 0; p.writeBigInt64BE(BigInt(expiry || 0), 2); nm.copy(p, 10);
  const sig = crypto.sign(null, p, priv());
  return Buffer.concat([p, sig]).toString('base64url');
}

/** Holt den aktuellen Client und seine Version von GitHub. */
async function client() {
  const info = await fetch(INFO, { cache: 'no-store', signal: AbortSignal.timeout(20000) }).then(r => r.json());
  const jar = Buffer.from(await fetch(JAR, { cache: 'no-store', signal: AbortSignal.timeout(30000) }).then(r => { if (!r.ok) throw Error('jar ' + r.status); return r.arrayBuffer(); }));
  return { version: info.version, jar };
}
const VALID = /^[A-Za-z0-9_]{3,16}$/;
module.exports = { KEY, hasKey, code, client, valid: n => VALID.test(n) };
