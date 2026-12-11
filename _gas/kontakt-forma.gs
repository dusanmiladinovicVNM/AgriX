/**
 * AgriX sajt: prijem upita sa kontakt forme (agrix.rs).
 *
 * Samostalan Apps Script projekat, odvojen od skripti klijenata. Svaki upit se
 * upise u tabelu NAZIV_TABELE (list LIST) i stigne kao mejl na PRIMALAC, sa
 * adresom posetioca kao "odgovori na". Postavljanje: _gas/README.md.
 *
 * Sajt salje JSON kao text/plain (bez CORS preflight-a) na adresu web
 * aplikacije, a ova odgovara {ok:true} ili {ok:false, code}. Kod odgovora sajt
 * koristi samo da izabere poruku; posetilac uvek dobija i rezervu (mejl,
 * telefon).
 */
const PRIMALAC = 'office@agrix.rs';
const NAZIV_TABELE = 'AgriX upiti sa sajta';
const LIST = 'Upiti';

// Polja upita: kljuc u JSON-u, naslov kolone i u mejlu, najveca duzina.
// Redosled je redosled kolona; nova polja idu na kraj, ispred kolone Mejl.
const POLJA = [
  ['vrsta', 'Vrsta', 60],
  ['ime', 'Ime i prezime', 120],
  ['firma', 'Firma / otkupljivač', 160],
  ['email', 'Email', 160],
  ['telefon', 'Telefon', 40],
  ['mesto', 'Mesto', 120],
  ['tip', 'Tip firme', 60],
  ['stanice', 'Broj stanica', 20],
  ['roba', 'Vrste robe', 200],
  ['softver', 'Postojeći softver', 200],
  ['interes', 'Zanima me', 300],
  ['poruka', 'Poruka', 3000],
  ['strana', 'Strana', 200]
];
const KOLONE = ['Vreme'].concat(POLJA.map(function (p) { return p[1]; }), ['Mejl']);

// Zastita od zatrpavanja. Apps Script ne vidi adresu posetioca, pa se broji
// ukupno i po email adresi iz upita.
const MAX_NA_SAT = 30;
const MAX_PO_ADRESI = 3;
const EMAIL_RE = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/;

function doPost(e) {
  let odgovor;
  try {
    odgovor = primiUpit_(e && e.postData ? e.postData.contents : '');
  } catch (err) {
    console.error('kontakt-forma: ' + (err && err.stack ? err.stack : err));
    odgovor = { ok: false, code: 'GRESKA' };
  }
  return json_(odgovor);
}

// Provera da je web aplikacija ziva (otvaranje adrese u pregledacu).
function doGet() {
  return json_({ ok: true, servis: 'agrix-kontakt' });
}

/**
 * Pokreni jednom iz editora (Run -> podesi): Google trazi odobrenje za tabele i
 * slanje mejla, pravi se tabela i na PRIMALAC stize probni mejl sa linkom.
 */
function podesi() {
  const tabela = list_().getParent();
  MailApp.sendEmail(PRIMALAC, 'AgriX sajt: kontakt forma je podešena',
    'Upiti sa sajta stižu na ovu adresu i upisuju se u tabelu:\n' + tabela.getUrl());
  console.log('Tabela upita: ' + tabela.getUrl());
}

function primiUpit_(telo) {
  let d;
  try { d = JSON.parse(telo || ''); } catch (err) { return { ok: false, code: 'FORMAT' }; }
  if (!d || typeof d !== 'object' || Array.isArray(d)) return { ok: false, code: 'FORMAT' };

  // Skriveno polje popunjava samo program koji puni sva polja redom. Odgovor je
  // isti kao za pravi upit, da ne nauci da je odbijen.
  if (ocisti_(d.website, 200)) return { ok: true };

  const u = {};
  POLJA.forEach(function (p) { u[p[0]] = ocisti_(d[p[0]], p[2]); });
  if (!u.ime || !EMAIL_RE.test(u.email)) return { ok: false, code: 'POLJA' };
  if (!u.vrsta) u.vrsta = 'Upit';

  let list, red;
  const brava = LockService.getScriptLock();
  if (!brava.tryLock(10000)) return { ok: false, code: 'ZAUZETO' };
  try {
    if (!propusti_(u.email.toLowerCase())) return { ok: false, code: 'LIMIT' };
    list = list_();
    list.appendRow([new Date()].concat(POLJA.map(function (p) { return zaTabelu_(u[p[0]]); }), ['šaljem']));
    red = list.getLastRow();
  } finally {
    brava.releaseLock();
  }

  // Upit je sacuvan pre slanja mejla: ako mejl ne prodje, upit ostaje u tabeli
  // sa razlogom u koloni Mejl, a posetilac dobija potvrdu prijema.
  let status = 'poslat';
  try {
    posaljiMejl_(u);
  } catch (err) {
    status = 'greška: ' + String(err && err.message ? err.message : err).slice(0, 200);
    console.error('kontakt-forma mejl: ' + status);
  }
  list.getRange(red, KOLONE.length).setValue(status);
  return { ok: true };
}

function posaljiMejl_(u) {
  const naslov = ('AgriX sajt: ' + u.vrsta + ' - ' + (u.firma || u.ime)).replace(/\s+/g, ' ').slice(0, 150);
  const redovi = POLJA.filter(function (p) { return u[p[0]]; })
    .map(function (p) { return p[1] + ': ' + u[p[0]]; });
  MailApp.sendEmail({
    to: PRIMALAC,
    replyTo: u.email,
    subject: naslov,
    body: redovi.join('\n') + '\n\nOdgovor na ovaj mejl ide direktno pošiljaocu upita.'
  });
}

function propusti_(adresa) {
  const kes = CacheService.getScriptCache();
  const sat = 'sat_' + Math.floor(Date.now() / 3600000);
  const adr = 'adr_' + adresa.slice(0, 200);
  const nSat = Number(kes.get(sat) || 0);
  const nAdr = Number(kes.get(adr) || 0);
  if (nSat >= MAX_NA_SAT || nAdr >= MAX_PO_ADRESI) return false;
  kes.put(sat, String(nSat + 1), 3600);
  kes.put(adr, String(nAdr + 1), 3600);
  return true;
}

function list_() {
  const svojstva = PropertiesService.getScriptProperties();
  const id = svojstva.getProperty('TABELA_ID');
  let tabela = id ? SpreadsheetApp.openById(id) : null;
  if (!tabela) {
    tabela = SpreadsheetApp.create(NAZIV_TABELE);
    tabela.getSheets()[0].setName(LIST);
    svojstva.setProperty('TABELA_ID', tabela.getId());
  }
  const list = tabela.getSheetByName(LIST) || tabela.insertSheet(LIST);
  if (list.getLastRow() === 0) {
    list.appendRow(KOLONE);
    list.setFrozenRows(1);
    list.getRange(1, 1, 1, KOLONE.length).setFontWeight('bold');
  }
  return list;
}

// Tekst posetioca, bez kontrolnih znakova, skracen na najvecu duzinu.
function ocisti_(v, max) {
  if (v === null || v === undefined) return '';
  if (Array.isArray(v)) v = v.join(', ');
  return String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
}

// Vrednost koja pocinje sa = + - @ tabela bi citala kao formulu; apostrof je
// cuva kao tekst (i telefon +381 ostaje tekst, ne broj).
function zaTabelu_(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
