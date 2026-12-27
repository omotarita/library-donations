/**
 * Books on Wheels: lets the donation page read the total and the donations.
 *
 * SETUP
 * 1. Name the total cost cell (now G19) TotalCost and the rate cell (C3) NgnRate
 *    (Data > Named ranges). Named cells move when you insert rows.
 * 2. Extensions > Apps Script. Paste this file in.
 * 3. Run "setup" once and allow access. It creates the Donations tab.
 * 4. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 *    Copy the URL into SCRIPT_URL in index.html.
 *
 * EACH GIFT: add one row to Donations: Date, Amount NGN.
 */
const TAB = 'Donations';

function setup() {
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheetByName(TAB) || ss.insertSheet(TAB);
  if (sh.getLastRow() === 0) sh.appendRow(['Date', 'Amount NGN']);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** Public: only the goal and a list of amounts, all in naira. No names or emails. */
function doGet() {
  const ss = SpreadsheetApp.getActive();
  const rate = Number(ss.getRangeByName('NgnRate').getValue()); // pounds per 1 naira
  const goal = Number(ss.getRangeByName('TotalCost').getValue()) / rate;
  const donations = ss.getSheetByName(TAB).getDataRange().getValues().slice(1)
    .map(r => Number(r[1]) || 0)
    .filter(v => v > 0);
  return json_({ goal, donations });
}
