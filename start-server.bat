@echo off
REM Optional: serves the app at http://localhost:8000 (needs Python installed).
cd /d "%~dp0"
start "" http://localhost:8000
python -m http.server 8000
