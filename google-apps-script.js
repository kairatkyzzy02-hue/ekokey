/*  ЭкоKey — оқушылардың нәтижелерін Google кестеге жинайтын код.
    1-жолдағы PIN-ді өзіңіздің құпия санға ауыстырыңыз (мұғалім кабинетіне кіру үшін). */
const PIN = '1234';

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('Нәтижелер');
  if (!sh) sh = ss.insertSheet('Нәтижелер');
  if (sh.getLastRow() === 0) {
    sh.appendRow(['Уақыты', 'Аты-жөні', 'Сынып', 'Түрі', 'Тақырып', 'Нәтиже', 'Мәтін']);
    sh.setFrozenRows(1);
  }
  return sh;
}

// Формула ретінде оқылмауы үшін (=, +, -, @ белгілерімен басталатын мәтін)
function clean_(v) {
  v = String(v == null ? '' : v).slice(0, 5000);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    sheet_().appendRow([new Date(), clean_(d.name), clean_(d.cls), clean_(d.type),
                        clean_(d.title), clean_(d.score), clean_(d.text)]);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  if ((e.parameter.pin || '') !== PIN) return json_({ error: 'pin' });
  const values = sheet_().getDataRange().getValues().slice(1);
  const rows = values.map(r => [
    r[0] instanceof Date ? Utilities.formatDate(r[0], 'Asia/Almaty', 'dd.MM.yyyy HH:mm') : r[0],
    r[1], r[2], r[3], r[4], r[5], r[6]
  ]);
  return json_({ rows: rows });
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
