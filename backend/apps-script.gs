/**
 * 모바일 청첩장 방명록 저장용 Google Apps Script
 *
 * 스프레드시트 > 확장 프로그램 > Apps Script 에 이 파일 내용을 붙여넣고
 * 웹 앱으로 배포한 뒤, 발급된 URL 을 assets/js/config.js 의 api.endpoint 에 넣는다.
 * 자세한 순서는 README 의 "방명록 연결" 참고.
 *
 * - Guestbook 시트: 방명록 (청첩장에 공개). hidden 열에 Y 를 넣으면 화면에서 숨김
 * - 아래 OnlyCurrentDoc 은 권한 범위를 이 스프레드시트 하나로 제한한다
 *
 * @OnlyCurrentDoc
 */

const SHEET_GUESTBOOK = 'Guestbook';
const MAX_NAME = 20;
const MAX_MESSAGE = 300;
const MAX_LIST = 200;

function doGet(e) {
  const type = e && e.parameter ? e.parameter.type : '';
  if (type !== 'guestbook') return json({ ok: false, error: 'invalid_type' });

  const sheet = getSheet(SHEET_GUESTBOOK, ['createdAt', 'name', 'message', 'hidden']);
  const rows = sheet.getDataRange().getValues().slice(1);
  const entries = rows
    // 숨김 처리한 글, 빈 행, 날짜가 잘못된 행은 제외한다
    .filter((r) => String(r[3]).trim().toUpperCase() !== 'Y')
    .filter((r) => r[0] && !isNaN(new Date(r[0]).getTime()) && r[1] !== '' && r[2] !== '')
    .map((r) => ({ createdAt: new Date(r[0]).toISOString(), name: String(r[1]), message: String(r[2]) }))
    .reverse()
    .slice(0, MAX_LIST);
  return json({ ok: true, entries });
}

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json({ ok: false, error: 'invalid_body' });
  }
  // 숨김 칸이 채워져 있으면 봇으로 보고 저장하지 않는다
  if (body.website) return json({ ok: true });

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return json({ ok: false, error: 'busy' });
  try {
    if (body.type === 'guestbook') return saveGuestbook(body);
    return json({ ok: false, error: 'invalid_type' });
  } finally {
    lock.releaseLock();
  }
}

function saveGuestbook(b) {
  const name = clean(b.name, MAX_NAME, false);
  const message = clean(b.message, MAX_MESSAGE, true);
  if (!name || !message) return json({ ok: false, error: 'invalid_input' });

  getSheet(SHEET_GUESTBOOK, ['createdAt', 'name', 'message', 'hidden'])
    .appendRow([new Date(), escapeCell(name), escapeCell(message), '']);
  return json({ ok: true });
}

// 제어 문자 제거, 길이 제한. 메시지만 줄바꿈 허용
function clean(value, max, allowNewline) {
  const pattern = allowNewline ? /[\u0000-\u0009\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]/g;
  return String(value == null ? '' : value).replace(pattern, ' ').trim().slice(0, max);
}

// 앞에 ' 를 추가해 항상 문자열로 저장한다 (수식 주입 방지, 숫자·날짜 자동 변환 방지)
function escapeCell(v) {
  return "'" + v;
}

function getSheet(name, header) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(header);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
