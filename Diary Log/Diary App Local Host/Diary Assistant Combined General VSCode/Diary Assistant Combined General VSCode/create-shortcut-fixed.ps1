# ============================================================================
# SMART DIARY - SHORTCUT CREATOR (PowerShell - More Reliable)
# ============================================================================

param()

# Colors
$Green = 'Green'
$Red = 'Red'
$Yellow = 'Yellow'
$Cyan = 'Cyan'

# Title
Write-Host "`n" -ForegroundColor $Green
Write-Host ("=" * 80) -ForegroundColor $Green
Write-Host "        SMART DIARY - AUTOMATIC SHORTCUT CREATOR (PowerShell)" -ForegroundColor $Green
Write-Host ("=" * 80) -ForegroundColor $Green
Write-Host "`n"

# Define paths
$ProjectPath = "D:\Kishore Anna Project\Diary Assistant Combined General VSCode"
$LauncherScript = "$ProjectPath\launch-diary.bat"
$DesktopPath = "$env:USERPROFILE\Desktop"
$ShortcutPath = "$DesktopPath\Smart Diary.lnk"

# Validation
Write-Host "Checking prerequisites...`n" -ForegroundColor $Cyan

$AllGood = $true

# Check project folder
if (Test-Path $ProjectPath) {
    Write-Host "✓ Project folder found: $ProjectPath" -ForegroundColor $Green
} else {
    Write-Host "✗ Project folder NOT found: $ProjectPath" -ForegroundColor $Red
    $AllGood = $false
}

# Check launcher script
if (Test-Path $LauncherScript) {
    Write-Host "✓ Launcher script found: $LauncherScript" -ForegroundColor $Green
} else {
    Write-Host "✗ Launcher script NOT found: $LauncherScript" -ForegroundColor $Red
    $AllGood = $false
}

# Check Desktop folder
if (Test-Path $DesktopPath) {
    Write-Host "✓ Desktop folder found: $DesktopPath" -ForegroundColor $Green
} else {
    Write-Host "✗ Desktop folder NOT found: $DesktopPath" -ForegroundColor $Red
    $AllGood = $false
}

Write-Host "`n"

# Exit if validation failed
if (-not $AllGood) {
    Write-Host ("=" * 80) -ForegroundColor $Red
    Write-Host "ERROR: Validation failed. Please check paths above." -ForegroundColor $Red
    Write-Host ("=" * 80) -ForegroundColor $Red
    Read-Host "`nPress Enter to exit"
    exit 1
}

# Create shortcut
Write-Host "Creating shortcut...`n" -ForegroundColor $Cyan

try {
    # Create WScript.Shell COM object
    $WshShell = New-Object -ComObject WScript.Shell
    
    # Create shortcut object
    $Shortcut = $WshShell.CreateShortcut($ShortcutPath)
    
    # Configure shortcut
    $Shortcut.TargetPath = "cmd.exe"
    $Shortcut.Arguments = "/c `"$LauncherScript`""
    $Shortcut.WorkingDirectory = $ProjectPath
    $Shortcut.Description = "Smart Diary Assistant - Double-click to launch"
    $Shortcut.WindowStyle = 1  # Normal window
    
    # Save shortcut
    $Shortcut.Save()
    
    Write-Host "✓ Shortcut created successfully!" -ForegroundColor $Green
    Write-Host "  Location: $ShortcutPath`n" -ForegroundColor $Green
    
} catch {
    Write-Host "✗ Error creating shortcut:" -ForegroundColor $Red
    Write-Host "  $($_.Exception.Message)`n" -ForegroundColor $Red
    Read-Host "Press Enter to exit"
    exit 1
}

# Verify shortcut was created
if (Test-Path $ShortcutPath) {
    Write-Host ("=" * 80) -ForegroundColor $Green
    Write-Host "SUCCESS! Desktop shortcut created!" -ForegroundColor $Green
    Write-Host ("=" * 80) -ForegroundColor $Green
    Write-Host "`nYou can now:" -ForegroundColor $Cyan
    Write-Host "  1. Go to your Desktop" -ForegroundColor $Yellow
    Write-Host "  2. Find: 'Smart Diary' shortcut" -ForegroundColor $Yellow
    Write-Host "  3. Double-click it to launch your app!" -ForegroundColor $Yellow
    Write-Host "`n"
} else {
    Write-Host "✗ Error: Shortcut file was not created at: $ShortcutPath" -ForegroundColor $Red
    Write-Host "`n"
    Read-Host "Press Enter to exit"
    exit 1
}
