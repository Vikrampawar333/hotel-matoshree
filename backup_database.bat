@echo off
cd /d "%~dp0"
if not exist "backups" mkdir "backups"

for /f "tokens=1-4 delims=/ " %%a in ("%date%") do set D=%%d-%%b-%%c
set T=%time:~0,2%%time:~3,2%
set T=%T: =0%

copy /Y "backend\hospitality.db" "backups\hospitality_%D%_%T%.db" >nul
echo Backup saved to backups\hospitality_%D%_%T%.db
pause
