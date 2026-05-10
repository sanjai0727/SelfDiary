' Create desktop shortcut for Smart Diary
Set oWS = CreateObject("WScript.Shell")
Set oFSO = CreateObject("Scripting.FileSystemObject")

desktopPath = oWS.SpecialFolders("Desktop")
projectPath = "D:\Kishore Anna Project\Diary Assistant Combined General VSCode"
launcherPath = projectPath & "\launch-diary.bat"
linkPath = desktopPath & "\Smart Diary.lnk"

' Create shortcut
Set oLink = oWS.CreateShortcut(linkPath)
oLink.TargetPath = "cmd.exe"
oLink.Arguments = "/c """ & launcherPath & """"
oLink.WorkingDirectory = projectPath
oLink.Description = "Smart Diary Assistant"
oLink.WindowStyle = 1
oLink.Save

WScript.Echo "Shortcut created at: " & linkPath
