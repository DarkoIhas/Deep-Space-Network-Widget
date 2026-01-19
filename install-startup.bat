@echo off
:: Create a shortcut in Windows Startup folder for DSN Widget
:: This script will add the widget to run automatically on Windows startup

set STARTUP_FOLDER=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup
set SCRIPT_DIR=%~dp0
set SHORTCUT_NAME=DSN Widget.vbs

:: Create a VBScript that launches the widget silently
echo Set WshShell = CreateObject("WScript.Shell") > "%STARTUP_FOLDER%\%SHORTCUT_NAME%"
echo WshShell.CurrentDirectory = "%SCRIPT_DIR%" >> "%STARTUP_FOLDER%\%SHORTCUT_NAME%"
echo WshShell.Run "cmd /c npm start", 0, False >> "%STARTUP_FOLDER%\%SHORTCUT_NAME%"

echo.
echo DSN Widget has been added to Windows Startup!
echo Location: %STARTUP_FOLDER%\%SHORTCUT_NAME%
echo.
echo The widget will now start automatically when you log in to Windows.
echo To remove it, run: uninstall-startup.bat
echo.
pause
