// Proba kontakt-forma.gs u node-u, sa zamenama za Google servise.
// Pokretanje iz korena repoa: node _gas/kontakt-forma.test.js
const fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path');
const src = fs.readFileSync(process.argv[2] || path.join(__dirname, 'kontakt-forma.gs'), 'utf8');

function okruzenje(opts) {
  opts = opts || {};
  const st = { rows: [], mails: [], cache: {}, props: {}, created: 0, locked: false, statusCells: {} };
  const sheet = {
    appendRow: r => st.rows.push(r.slice()),
    getLastRow: () => st.rows.length,
    setFrozenRows: () => {}, getRange: (r, c) => ({
      setFontWeight: () => {},
      setValue: v => { st.statusCells[r + ':' + c] = v; st.rows[r - 1][c - 1] = v; }
    }),
    setName: () => {}, getParent: () => ss
  };
  const ss = { getId: () => 'ID1', getSheets: () => [sheet], getSheetByName: () => sheet, insertSheet: () => sheet, getUrl: () => 'https://x' };
  const ctx = {
    console: { log() {}, error() {} },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: t => ({ setMimeType: () => ({ text: t }) }) },
    CacheService: { getScriptCache: () => ({ get: k => st.cache[k] || null, put: (k, v) => { st.cache[k] = v; } }) },
    LockService: { getScriptLock: () => ({ tryLock: () => { if (opts.lockBusy) return false; st.locked = true; return true; }, releaseLock: () => { st.locked = false; } }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => st.props[k] || null, setProperty: (k, v) => { st.props[k] = v; } }) },
    SpreadsheetApp: { openById: () => ss, create: () => { st.created++; return ss; } },
    MailApp: { sendEmail: m => { if (opts.mailFail) throw new Error('Service invoked too many times'); st.mails.push(m); } }
  };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  const post = body => JSON.parse(ctx.doPost({ postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) } }).text);
  return { st, post, ctx };
}

let n = 0; const t = (ime, f) => { f(); n++; console.log('ok', ime); };
const dobar = { vrsta: 'Demonstracija', ime: 'Pera Perić', firma: 'Hladnjača Test', email: 'pera@primer.rs', telefon: '+381 64 111 22 33', interes: 'Desktop, Mobile', poruka: 'Red 1\nRed 2', strana: '/index.html' };

t('pravi upit: red u tabeli, mejl, ok', () => {
  const { st, post } = okruzenje();
  assert.deepStrictEqual(post(dobar), { ok: true });
  assert.strictEqual(st.created, 1, 'tabela napravljena');
  assert.strictEqual(st.rows.length, 2, 'zaglavlje + upit');
  assert.strictEqual(st.rows[0][0], 'Vreme');
  assert.strictEqual(st.rows[0][st.rows[0].length - 1], 'Mejl');
  const r = st.rows[1];
  assert.strictEqual(r.length, st.rows[0].length, 'isti broj kolona');
  assert.strictEqual(r[1], 'Demonstracija'); assert.strictEqual(r[2], 'Pera Perić');
  assert.strictEqual(r[5], "'+381 64 111 22 33", 'telefon ostaje tekst');
  assert.strictEqual(r[r.length - 1], 'poslat');
  assert.strictEqual(st.mails.length, 1);
  assert.strictEqual(st.mails[0].to, 'office@agrix.rs');
  assert.strictEqual(st.mails[0].replyTo, 'pera@primer.rs');
  assert.ok(/Hladnjača Test/.test(st.mails[0].subject));
  assert.ok(/Poruka: Red 1\nRed 2/.test(st.mails[0].body));
  assert.ok(!/Mesto:/.test(st.mails[0].body), 'prazno polje nije u mejlu');
  assert.strictEqual(st.locked, false, 'brava otpustena');
});

t('skriveno polje: ok, bez reda i mejla', () => {
  const { st, post } = okruzenje();
  assert.deepStrictEqual(post(Object.assign({ website: 'http://spam' }, dobar)), { ok: true });
  assert.strictEqual(st.rows.length, 0); assert.strictEqual(st.mails.length, 0);
});

t('bez imena ili sa losim mejlom: POLJA', () => {
  const { st, post } = okruzenje();
  assert.deepStrictEqual(post(Object.assign({}, dobar, { ime: '  ' })), { ok: false, code: 'POLJA' });
  assert.deepStrictEqual(post(Object.assign({}, dobar, { email: 'pera@primer' })), { ok: false, code: 'POLJA' });
  assert.deepStrictEqual(post(Object.assign({}, dobar, { email: 'a@b.rs, c@d.rs' })), { ok: false, code: 'POLJA' });
  assert.strictEqual(st.rows.length, 0);
});

t('los JSON: FORMAT', () => {
  const { post } = okruzenje();
  assert.deepStrictEqual(post('nije json'), { ok: false, code: 'FORMAT' });
  assert.deepStrictEqual(post('[1,2]'), { ok: false, code: 'FORMAT' });
  assert.deepStrictEqual(post(''), { ok: false, code: 'FORMAT' });
});

t('formula iz forme ostaje tekst', () => {
  const { st, post } = okruzenje();
  post(Object.assign({}, dobar, { firma: '=HYPERLINK("http://x","klik")', poruka: '@SUM(A1)' }));
  assert.strictEqual(st.rows[1][3], '\'=HYPERLINK("http://x","klik")');
  assert.strictEqual(st.rows[1][12], "'@SUM(A1)");
});

t('duzina i kontrolni znakovi', () => {
  const { st, post } = okruzenje();
  post(Object.assign({}, dobar, { ime: 'Ana\u0007 ' + 'x'.repeat(500) }));
  assert.strictEqual(st.rows[1][2].length, 120); assert.ok(!/\u0007/.test(st.rows[1][2]));
});

t('cetvrti upit sa iste adrese u satu: LIMIT', () => {
  const { st, post } = okruzenje();
  for (let i = 0; i < 3; i++) assert.deepStrictEqual(post(dobar), { ok: true });
  assert.deepStrictEqual(post(Object.assign({}, dobar, { email: 'PERA@primer.rs' })), { ok: false, code: 'LIMIT' });
  assert.strictEqual(st.rows.length, 4); assert.strictEqual(st.locked, false);
});

t('31. upit u satu ukupno: LIMIT', () => {
  const { post } = okruzenje();
  for (let i = 0; i < 30; i++) assert.deepStrictEqual(post(Object.assign({}, dobar, { email: 'a' + i + '@primer.rs' })), { ok: true });
  assert.deepStrictEqual(post(Object.assign({}, dobar, { email: 'z@primer.rs' })), { ok: false, code: 'LIMIT' });
});

t('mejl ne prodje: upit ostaje u tabeli, ok', () => {
  const { st, post } = okruzenje({ mailFail: true });
  assert.deepStrictEqual(post(dobar), { ok: true });
  assert.ok(/^greška: Service invoked/.test(st.rows[1][st.rows[1].length - 1]));
});

t('brava zauzeta: ZAUZETO', () => {
  const { st, post } = okruzenje({ lockBusy: true });
  assert.deepStrictEqual(post(dobar), { ok: false, code: 'ZAUZETO' });
  assert.strictEqual(st.rows.length, 0);
});

t('bez vrste: Upit', () => {
  const { st, post } = okruzenje();
  const d = Object.assign({}, dobar); delete d.vrsta; post(d);
  assert.strictEqual(st.rows[1][1], 'Upit');
});

t('doGet i podesi', () => {
  const { st, ctx } = okruzenje();
  assert.deepStrictEqual(JSON.parse(ctx.doGet().text), { ok: true, servis: 'agrix-kontakt' });
  ctx.podesi();
  assert.strictEqual(st.mails.length, 1); assert.strictEqual(st.rows.length, 1);
});

console.log('PROSLO', n);
