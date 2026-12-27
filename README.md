# Books on Wheels donations

A one-page donation site. It reads the total cost and the donations from a Google Sheet, and Cloudflare hosts it.

| File | What it is |
| --- | --- |
| `public/index.html` | The page. Only `public/` goes online. |
| `sheet-script.gs` | A copy of the Google Apps Script that shares the totals with the page. |
| `src/worker.js` | Runs on Cloudflare. Every 5 minutes it saves the latest figures, and it puts them in the page so that it opens without waiting for Google. |
| `wrangler.jsonc` | Cloudflare settings. |

## Setup

1. In the sheet, use Data > Named ranges to name the total cost cell (G19) `TotalCost` and the pounds-per-naira rate cell (C3) `NgnRate`.
2. In Extensions > Apps Script, paste in `sheet-script.gs`. Run `setup` once and allow access.
3. Choose Deploy > New deployment > Web app. Execute as: **Me**. Who has access: **Anyone**.
4. Put the web app URL into `SCRIPT_URL` in `public/index.html` (already done for the current sheet). If it is ever empty, the page shows a fixed example total.
5. In Cloudflare, go to Workers & Pages, create an application from this repository and name it `library-donations`. Leave the build command empty and use `npx wrangler deploy` as the deploy command. Each push to `main` then updates the site.

If you change the script, paste it into Apps Script again, then edit the existing deployment and pick a new version. The URL stays the same.

## Updating the sheet (people and AI agents)

- **Donations:** add one row per gift to the Donations tab: the date, then the amount as a plain number (`5000`, not `₦5,000`) under either `Amount NGN` or `Amount GBP`, never both. Pounds are converted at the rate in `NgnRate`.
- Do not rename the `Amount GBP` heading. Running `setup` adds it if it is missing.
- **Costs:** insert new rows inside the range the total adds up, then check that the total includes them.
- Do not overwrite the total or rate cells, or rename the Donations tab.
- Agree who records each donation, so that none is counted twice.
- This repository is public. Keep donor names, the sheet link, passwords and keys out of it.

Open pages pick up changes within about a minute.
