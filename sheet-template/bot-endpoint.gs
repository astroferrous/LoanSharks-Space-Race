/**
 * LoanSharks Space Race: the web address Sharkbot (the LoanSharks Submissions bot) calls.
 *
 * The Space Race sheet has no other script, so its Apps Script project (Extensions > Apps Script, from the
 * event sheet) holds two files: this one, and bot.gs from the LoanSharks-Discord-Bot repo (sheet/bot.gs).
 * Deploy it as a Web app: Execute as Me, Who has access Anyone. See the sheet's Read me tab.
 *
 * It only answers the bot, and only when the bot sends the right secret (BOT_SECRET in Script properties).
 * Approving a submission puts a 1 in the team's column on the Bounties tab and marks the row Approved on
 * the Submissions tab, which the Flight Log tab mirrors.
 */

function doPost(e) {
  let answer;
  try {
    const request = JSON.parse(e.postData.contents);
    answer = request.bot ? botRequest(SpreadsheetApp.getActive(), request) : { ok: false, error: 'This address is only for the Submissions bot.' };
  } catch (err) {
    answer = { ok: false, error: 'The sheet script failed: ' + (err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(answer)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput('The Space Race sheet is ready for the Submissions bot.');
}
