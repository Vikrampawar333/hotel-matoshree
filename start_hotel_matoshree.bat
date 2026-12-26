@echo off
title Hotel Matoshree - Counter Server (Port 3000)
cd /d "%~dp0"

echo ============================================================
echo   HOTEL MATOSHREE - Starting System on Port 3000
echo ============================================================
echo.

if not exist "dist\index.html" (
    echo [Setup] Building frontend files for the first time...
    call npm run build
)

set PORT=3000

for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4"') do (
    for /f "tokens=1" %%b in ("%%a") do (
        set LOCAL_IP=%%b
    )
)

echo   Counter PC (Admin) : http://localhost:3000/
if defined LOCAL_IP (
    echo   Wi-Fi Staff Mobile : http://%LOCAL_IP%:3000/?role=staff
    echo   Wi-Fi Table T-01   : http://%LOCAL_IP%:3000/?table=T-01
)
echo.
echo   Keep this window open while the hotel is running.
echo ============================================================
echo.

start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:3000/"
python run_backend.py
pause
