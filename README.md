# AV Creation – Smart Item Code System

Item code generator, decoder, barcode label printing and stock register for AV Creation.

Code format (no separators): `ITEM + MONTH + YEAR + SERIAL + RATE CODE`

Example: `SHT03260125HH` = Shirt, March 2026, serial 012, last rate ₹500.

- **ITEM**: 3 letters from the Item Name Master (SHT, JKT, KRT …)
- **MONTH / YEAR**: 2 digits each (0326 = March 2026)
- **SERIAL**: 1 to 5 digits, used exactly as typed (7, 12, 012, 00012)
- **RATE CODE**: first digit stays a number; the rest use the BLACKSMITH chart
  (0=H 1=B 2=L 3=A 4=C 5=K 6=S 7=M 8=I 9=T). Rate must be ₹10 or more.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app (HTML, CSS, JavaScript in one file) |
| `Code.gs` | Google Apps Script for the optional Google Sheet cloud sync |

## Run it

Download `index.html` and double-click it so it opens in Google Chrome. Sign in, then use the menu on the left.

## Features

- Dashboard with saved codes, stock, today's in/out and stock value
- Generate (auto-saves, next serial fills itself, MRP and opening stock), with label preview and print right below
- Decode any code, including MRP and stock
- Stock In / Out with USB barcode scanner support
- Bulk print: a run of serials, or one serial with many labels
- Saved codes: search, reprint, edit MRP, export CSV
- Label & barcode settings: 10 label sizes plus your own, default size, lines on/off (shop name, item name, code, MRP, 2 extra lines), Code 128 barcode aligned to the printer's 203 dpi dots
- BLACKSMITH chart behind a PIN
- Item Name Master, sample test cases, rate code checks
- Backup to JSON / CSV, optional Google Sheet sync across computers and mobiles

## Printer (TVS LP 46 Dlite)

1. Install the TVS Windows driver.
2. In Printing Preferences create a stock with the page size shown in Label & Barcode Settings, and choose Thermal Transfer (ribbon).
3. In Chrome's print window: Margins **None**, Scale **Default**, Headers and footers **off**.
4. Use **Test print** with the border on and adjust Move right / down until centred.

## Google Sheet sync (optional)

1. Create a Google Sheet, then **Extensions → Apps Script**.
2. Paste `Code.gs` and change `SYNC_KEY` to your own secret.
3. Add an HTML file named **Index** and paste `index.html` into it.
4. **Deploy → New deployment → Web app**, Execute as **Me**, access **Anyone**.
5. On the printing computer paste the web app URL and sync key in **Settings & Sync**.
6. On mobiles and other devices open the web app URL and enter the sync key.

## Note on security

Sign-in and the PIN keep casual users out. They are checked in the browser, so anyone who can read the file's source can read the coding rules. The data in the Google Sheet is protected by the sync key.
