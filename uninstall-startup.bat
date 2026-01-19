@echo off
:: Remove DSN Widget from Windows Startup

set STARTUP_FOLDER=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup
set SHORTCUT_NAME=DSN Widget.vbs

if exist "%STARTUP_FOLDER%\%SHORTCUT_NAME%" (
    del "%STARTUP_FOLDER%\%SHORTCUT_NAME%"
    echo DSN Widget has been removed from Windows Startup.
) else (
    echo DSN Widget was not found in Windows Startup.
)

echo.
pause
