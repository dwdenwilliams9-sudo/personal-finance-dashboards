# Personal Finances – app launcher

Installable launcher (icon, full screen) for the Personal Finances Google Apps Script web app.
It contains no financial data and no app code: it only opens the app, and each user's data stays in their own Google Drive.

Install: open the github.io link, then
- Android (Chrome): ⋮ → Install app / Add to Home screen
- iPhone (Safari): Share → Add to Home Screen
- Computer (Chrome/Edge): the install icon in the address bar

`den/` is a second, private launcher. The app behind it is set to "Only myself" in Google Apps Script, so only its owner can open it.

## offline/ – works without internet

`offline/` is the full Personal Finances app (team version, names blanked) saved on the device by a service worker, so it opens with no network.
Its data stays only on that phone or computer, in the browser – nothing is sent to GitHub or Google.
Move data in and out with **Download backup** / **Data Input → Restore from backup** (restore adds and updates, it never deletes).
Open https://dwdenwilliams9-sudo.github.io/personal-finance-dashboards/offline/ once while online, then install it.

## Screenshots

Data Input reads screenshots of the PPS portal (Consolidated portfolio) and the Old Mutual app (Save & Invest). Reading happens on the device with Tesseract (Apache 2.0), kept in `offline/ocr/`; the online app loads the same files from jsDelivr. You check the values before they are saved.

## Recent bank transactions

Data Input also reads FNB's "Account transaction history" CSV for current and credit card accounts. Only transactions after the last loaded statement count, and the next statement replaces them.

## FNB share transactions

Data Input also reads FNB Share Investor's "Cash Transaction History" and "Order History" downloads (CSV or PDF). They bring the share cash and the number of shares up to date after the last quarterly statement; the next statement takes over.

## Investment income on Cash Flow

Each fixed deposit's interest (as it accrues) and the dividends in the FNB share account show as income lines, apart from the income received in the bank.

## Offline behaviour (keep this when updating the apps)

The launchers open the live app at Google. With no internet, or when Google does not answer, they open `offline/` instead if this device was linked with the sync key. Each `sw.js` keeps its files in its own browser database and may delete only its own caches, because all apps on this web address share one cache.

## Amounts in R'000 or Full Rand (keep this when updating the apps)

R'000 is the default on every tab; Full Rand is the option (the unit bar above each tab, `pf-unit` on the device). New code must show money through `R0` / `RC` (table cells), `RP` (tiles, headings and sentences) or `R0x` / `RCx` (exact Rand: hover boxes, messages, unit prices). Excel downloads hold the exact Rand amounts.
