/**
 * TASEN ボタンクリックトラッキング
 * Google Apps Script (GAS) - Webアプリとしてデプロイ
 *
 * このスクリプトを Google Apps Script にコピペして使います。
 * セットアップ手順は setup_guide.md を参照。
 */

// ↓↓↓ スプレッドシートのIDをここに貼り付け ↓↓↓
// （URLの https://docs.google.com/spreadsheets/d/【ここがID】/edit の部分）
const SPREADSHEET_ID = 'ここにスプレッドシートIDを貼り付け';

function getSheet() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName('clicks');
  if (!sheet) {
    sheet = ss.insertSheet('clicks');
    // ヘッダー行を追加
    sheet.appendRow([
      'タイムスタンプ',
      'IPアドレス',
      'ボタン種別',
      'クライアント時刻',
      'User-Agent',
      'リファラー',
      'ページURL'
    ]);
    // ヘッダー行を太字にする
    sheet.getRange(1, 1, 1, 7).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/**
 * POSTリクエストを受け取ってスプレッドシートに記録
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const sheet = getSheet();

    // フロントエンド側で ipify.org から取得したIPを使用
    const ip = data.ip || '(不明)';

    sheet.appendRow([
      new Date().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' }),
      ip,
      data.button || '不明',
      data.timestamp || '',
      data.userAgent || '',
      data.referrer || '',
      data.page || ''
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * GASではリクエスト元IPを直接取得できないため、
 * ユーザーのIPはフロントエンド側で取得してペイロードに含める方式に切り替え可能。
 * ここではサーバー側のIPを記録（プロキシIP）。
 * 
 * より正確なIP取得が必要な場合は、フロントエンドで
 * https://api.ipify.org?format=json を呼び出してペイロードに含める。
 */
function getClientIP() {
  return '(GAS経由 - フロントIP参照)';
}

/**
 * GETリクエスト：簡易ダッシュボード表示用
 * ブラウザでGAS URLにアクセスすると集計が見える
 */
function doGet(e) {
  const sheet = getSheet();
  const data = sheet.getDataRange().getValues();
  const totalClicks = data.length - 1; // ヘッダー除外

  // ボタン別集計
  const buttonCounts = {};
  for (let i = 1; i < data.length; i++) {
    const btn = data[i][2];
    buttonCounts[btn] = (buttonCounts[btn] || 0) + 1;
  }

  // ユニークUA数（IP代替としてUAで概算）
  const uniqueUAs = new Set();
  for (let i = 1; i < data.length; i++) {
    uniqueUAs.add(data[i][4]);
  }

  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>TASEN Tracking</title>
<style>
body{font-family:sans-serif;max-width:600px;margin:40px auto;padding:20px;background:#0a0a12;color:#e8e6f0}
h1{background:linear-gradient(135deg,#f472b6,#a78bfa);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.card{background:#1a1a2e;border-radius:12px;padding:20px;margin:16px 0;border:1px solid rgba(255,255,255,.08)}
.stat{font-size:2rem;font-weight:800;color:#f472b6}
table{width:100%;border-collapse:collapse;margin-top:12px}
td,th{padding:8px 12px;text-align:left;border-bottom:1px solid rgba(255,255,255,.06);font-size:.9rem}
th{color:#a78bfa;font-size:.75rem;text-transform:uppercase}
</style></head><body>
<h1>TASEN Tracking Dashboard</h1>
<div class="card">
  <div>総クリック数</div>
  <div class="stat">${totalClicks}</div>
</div>
<div class="card">
  <div>推定ユニークユーザー数（UA基準）</div>
  <div class="stat">${uniqueUAs.size}</div>
</div>
<div class="card">
  <div>ボタン別クリック数</div>
  <table><tr><th>ボタン</th><th>回数</th></tr>
  ${Object.entries(buttonCounts).map(([k,v]) => '<tr><td>'+k+'</td><td>'+v+'</td></tr>').join('')}
  </table>
</div>
</body></html>`;

  return HtmlService.createHtmlOutput(html);
}
