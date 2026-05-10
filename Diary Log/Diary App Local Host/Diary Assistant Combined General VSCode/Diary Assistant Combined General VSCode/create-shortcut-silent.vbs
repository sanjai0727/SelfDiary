' Create desktop shortcut for Smart Diary (SILENT MODE)
' This version runs everything in background
' Only browser window is visible!

Set oWS = CreateObject("WScript.Shell")
Set oFSO = CreateObject("Scripting.FileSystemObject")

desktopPath = oWS.SpecialFolders("Desktop")
projectPath = "D:\Kishore Anna Project\Diary Assistant Combined General VSCode"
launcherPath = projectPath & "\launch-silent.bat"
linkPath = desktopPath & "\Smart Diary Silent.lnk"

' Create shortcut
Set oLink = oWS.CreateShortcut(linkPath)
oLink.TargetPath = "cscript.exe"
oLink.Arguments = "//nologo """ & projectPath & "\launch-silent.vbs"""
oLink.WorkingDirectory = projectPath
oLink.Description = "Smart Diary (Silent - Backend runs hidden)"
oLink.WindowStyle = 0  ' Hidden
oLink.Save

WScript.Echo "✓ Silent shortcut created: " & linkPath
