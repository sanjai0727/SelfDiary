' ============================================================================
' SMART DIARY - TRULY SILENT (Backend Only, No Electron Windows)
' ============================================================================
' Runs ONLY the server backend in hidden mode
' NO windows open at all - only browser appears to user
' ============================================================================

Set objWshShell = CreateObject("WScript.Shell")

projectPath = "D:\Kishore Anna Project\Diary Assistant Combined General VSCode"

' Run ONLY the server backend (bypasses Electron which creates windows)
' Uses a separate hidden batch file to start the server
' 0 = completely hidden, no window at all
objWshShell.Run "cmd /c """ & projectPath & "\launch-silent-backend.bat""", 0, False

' Wait for backend to fully start and be ready
WScript.Sleep 12000

' Open ONLY the browser (this is the only visible window)
objWshShell.Run "http://localhost:3001", 1, False


