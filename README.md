# Smart Marksheet Generator

A professional marksheet tool for schools, colleges, coaching institutes and teachers. Register students, define subjects and examinations, enter marks, get automatic results and grades, and download a printable PDF marksheet. Everything runs in your browser, on your own device, with no server, no account and no internet connection needed.

![Dashboard](screenshots/02-dashboard.png)

## Features

- **Dashboard**: total students, examinations and subjects, passed and failed counts, pass rate, highest and lowest scores, recent students and recent examinations.
- **Students**: add, edit, delete (with confirmation), search by name or roll number, view full details. Roll numbers are unique within a class, division and academic year; admission numbers are unique overall.
- **Subjects and examinations**: any number of subjects, each with its own maximum and passing marks. Each examination chooses which subjects it uses.
- **Marks entry**: rejects negative marks and marks above the maximum; marks can be edited and saved again.
- **Automatic results**: total, percentage, grade, subject-wise pass or fail, and overall result. One failed subject means the overall result is FAIL.
- **PDF marksheet**: A4 page with border, institution name and optional logo, student details, subject table, total, percentage, grade, result, generation date and signature lines for teacher and principal. It states that it is a computer-generated report and not an officially certified document.
- **Settings**: institution name and logo, default academic year, editable grading scale.
- **Backup and restore**: export all records to a JSON file and restore them later.
- **Works on desktop and phone**: responsive layout, light and dark appearance follow the device.

| Dashboard | Marks and result | Fail rule example |
|---|---|---|
| ![](screenshots/02-dashboard.png) | ![](screenshots/05-marks-and-result.png) | ![](screenshots/06-fail-rule-example.png) |

More images are in `screenshots/`, and a sample output is in `docs/sample-marksheet.pdf`.

## Technology

HTML, CSS and plain JavaScript (no framework, no build step). PDF generation uses [jsPDF](https://github.com/parallax/jsPDF) 2.5.1 (MIT), included in `js/vendor/`. Data is stored in the browser's `localStorage`.

## Run it on Windows

You do not need to install anything except a web browser (Chrome or Edge recommended).

**Option 1: double-click (simplest)**
1. Right-click `smart-marksheet-generator.zip` and choose **Extract All...** Do not run it from inside the ZIP.
2. Open the extracted `smart-marksheet-generator` folder.
3. Double-click `start-app.bat` (or `index.html`). The app opens in your browser.

**Option 2: local web server (optional)**
1. Install Python 3 from python.org if you do not have it.
2. Double-click `start-server.bat`. It opens `http://localhost:8000`.
3. Close the black window to stop the server.

Or in a terminal opened in the folder: `python -m http.server 8000`, then visit `http://localhost:8000`.

**Option 3: Node.js (optional)**: `npm install` then `npm start`.

> **Important:** browsers keep data separately for each address. Records saved when you open `index.html` directly are not visible at `http://localhost:8000`, and the same applies to different browsers. Pick one way of opening the app and keep using it, or move data with a backup file.

## Quick tour

1. **Settings**: enter your institution name, default academic year and optional logo.
2. **Setup**: add subjects (name, maximum marks, passing marks), then add an examination and tick its subjects.
3. **Students**: tap **Add student** and fill in the form.
4. **Marks**: choose a student and an examination, enter marks, tap **Save marks**.
5. Read the result, then tap **Download PDF marksheet**. The PDF goes to your browser's Downloads folder. Open it to print.

Want to try it first? Go to **Settings > Restore from a backup file** and choose `data/sample-demo-data.json`, or use **Load demonstration data** on an empty app.

## Back up and restore student records

Your records exist only in this browser on this computer, so back them up regularly. Clearing browser data, a browser reinstall or a Windows reset will delete them.

**Back up**
1. Open **Settings**.
2. Tap **Export backup (JSON file)**.
3. The file `marksheet-backup-YYYY-MM-DD.json` is saved in your Downloads folder.
4. Copy it to a safe place, such as a USB drive or cloud storage.

**Restore (same or new computer, phone or browser)**
1. Open the app (extract the project folder on the new computer first if needed).
2. Open **Settings**.
3. Under **Restore from a backup file**, choose your `.json` backup.
4. Read the confirmation, which shows how many students, subjects and examinations the file contains, then tap **Restore backup**.

Things to know:
- **Restoring replaces everything currently in the app.** Export a backup of the current data first if you want to keep it.
- The app validates the file and rejects anything that is not a valid backup, so a damaged or wrong file cannot overwrite your data.
- Backup files contain student names and details. Store them privately and do not publish them.
- Moving or renaming the project folder, or switching between `index.html` and `localhost`, can make saved data appear missing. Restore the latest backup to recover.
- Suggested routine: export a backup after each marks-entry session and keep the last few copies.

## Demonstration data

`data/sample-demo-data.json` holds invented records only: five students named Demo Student A to E, four subjects and two examinations. Student E scores high overall but fails Mathematics, and Student D fails Computer Science, to show the failing rule. Do not mix real student data into the sample file.

## Project structure

```
smart-marksheet-generator/
├── index.html                 Page structure
├── start-app.bat              Windows launcher (opens index.html)
├── start-server.bat           Optional local web server launcher
├── css/styles.css             Styling and theme colours
├── js/
│   ├── app.js                 Application logic
│   └── vendor/                jsPDF library and its licence
├── assets/                    Favicon and sample logo (upload it in Settings to test the PDF logo)
├── data/sample-demo-data.json Demonstration data (fake)
├── docs/                      Architecture notes and a sample PDF
├── screenshots/               Images used in this README
├── tests/e2e_test.py          Automated browser tests
├── requirements.txt           Explains that no Python packages are needed
├── package.json               Declares the bundled jsPDF version
├── CHANGELOG.md
└── LICENSE                    MIT
```

`requirements.txt` contains only comments: this project has no Python dependencies.

## Calculation rules

- Percentage = total obtained / total maximum x 100.
- Subject result: Pass when marks are at or above that subject's passing marks.
- Overall result: PASS only if every subject passes.
- Default grades (editable in Settings): 90+ A+, 80+ A, 70+ B, 60+ C, 50+ D, 35+ E, below 35 F.

## Run the automated tests (optional)

```
pip install playwright
playwright install chromium
python tests/e2e_test.py
```

The tests open the app in a headless browser and check student validation, duplicate prevention, marks validation, results, PDF download, backup and restore, and persistence.

## Customising

- Colours: variables at the top of `css/styles.css`.
- Starting settings and grades: the `DEF` object near the top of `js/app.js`.
- PDF layout: the `pdf()` function in `js/app.js`.

## Troubleshooting

| Problem | Fix |
|---|---|
| Page has no styling or colours | You opened it from inside the ZIP. Extract the ZIP first. |
| "PDF library not found" | Keep `js/vendor/jspdf.umd.min.js` in place. |
| PDF does not download | Allow downloads for the page in your browser settings. |
| Records are missing | Different browser or address, or browser data was cleared. Restore your latest backup. |
| "Could not save" message | The browser is blocking storage (private mode). Use a normal window. |

## Limitations

- Data is stored per browser and device; there is no multi-user sync.
- There is no password protection. Anyone with access to the browser profile can see the records.
- Reports and charts beyond the dashboard summary are not included.
- No Print button or output-folder picker: open the saved PDF and print it, or choose where to save in your browser's download settings.

## Licence

MIT, see `LICENSE`. jsPDF is MIT licensed, see `js/vendor/jspdf.LICENSE.txt`.
