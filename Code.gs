/**
 * AV Creation – Smart Item Code System
 * Google Sheet cloud sync (Google Apps Script)
 *
 * What this does:
 *  - Keeps all saved codes, stock movements, item names and settings in this Google Sheet
 *    (tabs: Items, Records, Stock, Settings – created automatically).
 *  - Serves the app itself, so any phone or computer can open it from the web app URL.
 *  - Lets the app on your printing computer sync with the same data.
 *
 * Setup: see the "Settings & Sync" page in the app.
 */

// CHANGE THIS to your own secret. Enter the same key in the app on every device.
const SYNC_KEY = 'CHANGE-ME-avc-2026';

const TABLES = {
  Items:    ['code', 'name'],
  Records:  ['code', 'itemCode', 'itemName', 'month', 'year', 'serial', 'rate', 'rateCode', 'createdAt', 'device', 'mrp'],
  Stock:    ['id', 'code', 'type', 'qty', 'note', 'at', 'device'],
  Settings: ['key', 'value']
};

/** Opening the web app URL shows the app (file "Index" in this project). */
function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('AV Creation – Smart Item Code System')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/** The app on your computer (opened as a file) talks to the Sheet through POST. */
function doPost(e) {
  let out;
  try {
    out = api(JSON.parse(e.postData.contents));
  } catch (err) {
    out = { ok: false, error: String((err && err.message) || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/** Single entry point. Also called directly by the app when it runs from the web app URL. */
function api(req) {
  try {
    if (!req || String(req.key) !== SYNC_KEY) return { ok: false, error: 'Wrong sync key' };
    const lock = LockService.getScriptLock();
    lock.waitLock(25000);          // one device writes at a time
    try {
      if (req.action === 'ping') return { ok: true, data: 'pong' };
      if (req.action === 'getAll') return { ok: true, data: readAll_() };
      if (req.action === 'apply') return { ok: true, data: { applied: applyOps_(req.ops || []) } };
      return { ok: false, error: 'Unknown action' };
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return { ok: false, error: String((err && err.message) || err) };
  }
}

/* ---------------- Sheet helpers ---------------- */

function sheet_(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  const cols = TABLES[name];
  // Write the header row if it is missing or out of date (new columns are always added at the end).
  const head = sh.getLastRow() === 0 ? [] : sh.getRange(1, 1, 1, cols.length).getDisplayValues()[0];
  if (head.join('|') !== cols.join('|')) {
    sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

/** Reads a tab as a list of objects. Display values keep 03 and 012 as text. */
function readTable_(name) {
  const sh = sheet_(name), cols = TABLES[name], last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, cols.length).getDisplayValues()
    .filter(function (r) { return r[0] !== ''; })
    .map(function (r) { const o = {}; cols.forEach(function (c, i) { o[c] = r[i]; }); return o; });
}

/** Rewrites a tab. Cells are formatted as plain text so leading zeros stay. */
function writeTable_(name, rows) {
  const sh = sheet_(name), cols = TABLES[name], last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, cols.length).clearContent();
  if (!rows.length) return;
  const range = sh.getRange(2, 1, rows.length, cols.length);
  range.setNumberFormat('@');
  range.setValues(rows.map(function (o) { return cols.map(function (c) { return o[c] == null ? '' : String(o[c]); }); }));
}

function readAll_() {
  const out = {};
  Object.keys(TABLES).forEach(function (t) { out[t] = readTable_(t); });
  return out;
}

/** ops: [{op:'upsert', table, row}] or [{op:'delete', table, key}] – applied in order. */
function applyOps_(ops) {
  const touched = {};
  ops.forEach(function (op) {
    if (!TABLES[op.table]) return;
    if (!touched[op.table]) {
      const map = {};
      readTable_(op.table).forEach(function (r) { map[r[TABLES[op.table][0]]] = r; });
      touched[op.table] = map;
    }
    const map = touched[op.table], keyCol = TABLES[op.table][0];
    if (op.op === 'upsert' && op.row && op.row[keyCol] != null && op.row[keyCol] !== '') map[String(op.row[keyCol])] = op.row;
    else if (op.op === 'delete') delete map[String(op.key)];
  });
  Object.keys(touched).forEach(function (t) {
    const map = touched[t];
    writeTable_(t, Object.keys(map).map(function (k) { return map[k]; }));
  });
  return ops.length;
}
