@echo off
cls
color 0A

set "PROJECT=D:\Kishore Anna Project\Diary Assistant Combined General VSCode"

echo.
echo ============================================================================
echo         SMART DIARY - APPLICATION LAUNCHER
echo ============================================================================
echo.
echo Starting Smart Diary Application...
echo.

REM Navigate to project
cd /d "%PROJECT%" || (
    color 0C
    echo ERROR: Project directory not found at %PROJECT%
    pause
    exit /b 1
)

REM Open VS Code
echo Opening VS Code...
start code .

REM Wait for VS Code to start
timeout /t 3 /nobreak >nul

REM Start application
echo.
echo Launching Diary Assistant...
echo Running: npm run electron:dev
echo.
call npm run electron:dev

endlocal

