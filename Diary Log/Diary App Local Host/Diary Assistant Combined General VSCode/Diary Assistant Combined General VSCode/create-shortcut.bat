@echo off
cls
color 0A
echo.
echo Creating Smart Diary shortcut...
echo.
cscript.exe //nologo "%~dp0create-shortcut.vbs"
echo.
echo ✓ Done! Check your Desktop!
echo.
timeout /t 2 /nobreak



