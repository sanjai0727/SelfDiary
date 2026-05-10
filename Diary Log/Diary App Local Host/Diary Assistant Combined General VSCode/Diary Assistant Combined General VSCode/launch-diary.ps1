# ============================================================================
# Smart Diary Assistant - PowerShell Application Launcher
# ============================================================================
# This script launches the Diary Assistant project in VS Code
# and automatically starts the application
# ============================================================================

# Set error action preference
$ErrorActionPreference = "Stop"

# Define project directory
$ProjectDir = "D:\Kishore Anna Project\Diary Assistant Combined General VSCode"
$AppName = "Smart Diary Assistant"

# Function to display messages with colors
function Write-Banner {
    param([string]$Message, [string]$Color = "Green")
    Write-Host "`n" -ForegroundColor $Color
    Write-Host ("=" * 80) -ForegroundColor $Color
    Write-Host "  $Message" -ForegroundColor $Color
    Write-Host ("=" * 80) -ForegroundColor $Color
    Write-Host "`n" -ForegroundColor $Color
}

function Write-Error-Banner {
    param([string]$Message)
    Write-Host "`n" -ForegroundColor Red
    Write-Host ("=" * 80) -ForegroundColor Red
    Write-Host "  ERROR: $Message" -ForegroundColor Red
    Write-Host ("=" * 80) -ForegroundColor Red
    Write-Host "`n" -ForegroundColor Red
}

function Write-Info {
    param([string]$Message)
    Write-Host "  $Message" -ForegroundColor Cyan
}

# Check if project directory exists
if (-not (Test-Path $ProjectDir)) {
    Write-Error-Banner "Project directory not found"
    Write-Host "Path: $ProjectDir" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

# Change to project directory
Set-Location $ProjectDir

# Check if Node.js is installed
$NodeCheck = Get-Command node -ErrorAction SilentlyContinue
if (-not $NodeCheck) {
    Write-Error-Banner "Node.js is not installed"
    Write-Host "Please install Node.js from: https://nodejs.org/" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

# Check if VS Code is installed
$CodeCheck = Get-Command code -ErrorAction SilentlyContinue
if (-not $CodeCheck) {
    Write-Error-Banner "Visual Studio Code is not installed"
    Write-Host "Please install VS Code from: https://code.visualstudio.com/" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

# Display startup message
Clear-Host
Write-Banner "DIARY ASSISTANT - Smart Application Launcher" "Green"

Write-Info "Project Path: $ProjectDir"
Write-Info "Date: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
Write-Info "Node.js: $(node --version)"
Write-Info "VS Code: Ready"

# Open VS Code
Write-Banner "Step 1: Opening project in Visual Studio Code..." "Cyan"
Start-Process code -ArgumentList "`"$ProjectDir`""

# Wait for VS Code to load
Write-Host "  Waiting for VS Code to load..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

# Launch the application
Write-Banner "Step 2: Launching Smart Diary Application..." "Cyan"
Write-Info "Command: npm run electron:dev"
Write-Info ""
Write-Host "  The application will start in a few moments..." -ForegroundColor Yellow
Write-Host "  Press Ctrl+C to stop the application." -ForegroundColor Yellow
Write-Host ""

# Execute the npm command
& npm run electron:dev

# Check if npm command failed
if ($LASTEXITCODE -ne 0) {
    Write-Error-Banner "Failed to start the application"
    Write-Host "Exit Code: $LASTEXITCODE" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Banner "Application closed successfully" "Green"
