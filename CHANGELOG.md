# Changelog

## 1.0.0
- Dashboard, students, subjects, examinations, marks entry, results, PDF marksheets, settings.
- Added: export and restore of backups (JSON) with validation.
- Added: sample demonstration data (`data/sample-demo-data.json`) and sample PDF.
- Added: automated end-to-end tests (`tests/e2e_test.py`).
- Fixed: student search did not filter while typing.
- Changed: PDFs now save through the browser, so the app works without Claude.
- Changed: PDF library is bundled locally and works offline.
- Fixed: label spacing in the PDF header.
