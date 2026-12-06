# Architecture

Smart Marksheet Generator is a static, client-side web app. There is no
backend and no build step: the browser loads `index.html`, which loads
`css/styles.css`, the bundled PDF library and `js/app.js`.

```
index.html ──► css/styles.css      (presentation)
          ├──► js/vendor/jspdf    (PDF drawing library, MIT)
          └──► js/app.js          (state, rules, screens, PDF layout)
                    │
                    ▼
            localStorage ("smg_v1")   ◄── export / import JSON backups
```

## Data model

Everything lives in one object, `db`, saved as JSON under the key `smg_v1`:

| Field | Shape |
|---|---|
| `students` | `{id, name, roll, adm, cls, div, year, inst, dob, contact}` |
| `subjects` | `{id, name, max, pass}` |
| `exams` | `{id, name, subs[]}` (`subs` empty means all subjects) |
| `marks` | `{ "studentId|examId|subjectId": number }` |
| `set` | `{inst, year, logo (data URL), grades [[minPercent, label], ...]}` |
| `n` | next unused id |

Subjects are rows, not fixed columns, so any number of subjects works.

## Code layout (js/app.js)

1. **State**: load `db` from `localStorage`, `save()` writes it back.
2. **Calculations**: `result()`, `gradeOf()`, `allResults()`. No screen code in here.
3. **Rendering**: `render()` redraws the active tab by building HTML strings.
   All user text passes through `esc()` before it enters HTML.
4. **Feature sections**: students, subjects and exams, marks, settings.
5. **Backup and restore**: `exportData()`, `cleanBackup()` (validation), `importData()`.
6. **PDF**: `pdf()` draws an A4 page with jsPDF and saves it.

## Rules implemented

- Percentage = total obtained / total maximum x 100.
- A student passes an exam only if every subject mark is at or above that subject's passing marks.
- Grade comes from the grading scale (highest minimum percentage that is met).
- Roll numbers are unique per class, division and academic year; admission numbers are unique overall.
- Marks must be numbers, not negative, and not above the subject's maximum.

## Design decisions

- **No server or database install**, so it runs by double-clicking a file.
- **Validated imports**: a backup is checked field by field before it can replace data.
- **No network use**: nothing is sent anywhere; the PDF library is bundled.
- **Known limit**: `localStorage` is per browser and per address, so backups are the way to move or protect data.
