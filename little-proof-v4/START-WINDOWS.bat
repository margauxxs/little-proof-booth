@echo off
cd /d "%~dp0"
py -3 -m pip install -r requirements.txt
if errorlevel 1 goto end
py -3 bridge.py --camera 0
:end
pause
