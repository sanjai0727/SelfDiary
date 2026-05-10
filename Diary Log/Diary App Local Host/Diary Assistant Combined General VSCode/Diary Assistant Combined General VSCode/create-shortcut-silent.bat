@echo off
cls
color 0A
echo.
echo Creating Silent Smart Diary shortcut...
echo.
cscript.exe //nologo "%~dp0create-shortcut-silent.vbs"
echo.
echo ✓ Done! Check your Desktop for "Smart Diary Silent" shortcut!
echo.
timeout /t 2 /nobreak
