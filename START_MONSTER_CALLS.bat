@echo off
cd /d "%~dp0"
echo Monster Calls is running. Keep this window open. Close it when you are done.
start "" http://localhost:8765
python -m http.server 8765 --bind 127.0.0.1
pause
