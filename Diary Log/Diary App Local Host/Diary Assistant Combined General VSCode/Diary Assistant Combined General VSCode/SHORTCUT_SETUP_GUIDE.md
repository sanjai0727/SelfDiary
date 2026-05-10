# ============================================================================
# SMART DIARY APPLICATION LAUNCHER - DESKTOP SHORTCUT SETUP GUIDE
# ============================================================================

## Overview
This guide will help you create a Windows desktop shortcut that automatically:
1. Opens Visual Studio Code with your Smart Diary project
2. Runs the application (npm run electron:dev)
3. Launches the app in your browser at localhost:3001

## Files Provided

Two launcher scripts are available in your project folder:

```
D:\Kishore Anna Project\Diary Assistant Combined General VSCode\
├── launch-diary.bat          ← Windows Batch Script (Recommended for most users)
└── launch-diary.ps1          ← PowerShell Script (Advanced alternative)
```

---

## OPTION 1: Create Shortcut Using Batch File (RECOMMENDED)
### ✅ Best Option - Works on all Windows systems

### Step 1: Navigate to Desktop
1. Right-click anywhere on your Desktop
2. Select: "New" → "Shortcut"
   - Or: "New" → "Create shortcut"

### Step 2: Enter Shortcut Target
In the "Create Shortcut" dialog, paste EXACTLY:
```
cmd /c "D:\Kishore Anna Project\Diary Assistant Combined General VSCode\launch-diary.bat"
```

**Screenshot Path:**
```
Create Shortcut Dialog
├── Where do you want the shortcut?
│   └── Desktop (selected)
├── What item would you like to create a shortcut for?
│   └── [Paste the command above] ← HERE
└── Next >
```

### Step 3: Name the Shortcut
In the next screen, enter a name like:
```
Smart Diary
```
or
```
Diary Assistant
```

### Step 4: Click "Finish"
Your shortcut is now created on the desktop!

---

## OPTION 2: Manually Create Shortcut with Advanced Options
### For customization (icon, working directory, window size)

### Step 1: Create Basic Shortcut
1. Right-click Desktop → "New" → "Shortcut"
2. Enter target:
   ```
   cmd /c "D:\Kishore Anna Project\Diary Assistant Combined General VSCode\launch-diary.bat"
   ```
3. Name it: `Smart Diary`
4. Click "Finish"

### Step 2: Customize the Shortcut
1. Right-click the shortcut on Desktop
2. Select: "Properties"

### Step 3: Configure Properties

**General Tab:**
- Name: `Smart Diary`
- Icon: (See "Change Icon" section below)

**Shortcut Tab:**
- **Target:** (should already be set)
  ```
  cmd /c "D:\Kishore Anna Project\Diary Assistant Combined General VSCode\launch-diary.bat"
  ```
  
- **Start in:** (Working Directory)
  ```
  D:\Kishore Anna Project\Diary Assistant Combined General VSCode
  ```
  
- **Run:** Select "Normal window" or "Minimized"
  - Recommended: "Normal window" (shows startup process)

- **Advanced:** 
  - ☐ Run as administrator (not required, but optional)

### Step 4: Change Icon (Optional)

To give your shortcut a custom icon:

1. Still in Shortcut Properties
2. Click: "Change Icon..." button
3. Select from system icons or browse for an icon file

**Recommended Icons:**
- Windows System: `C:\Windows\System32\shell32.dll` (has many app icons)
- Or use any `.ico` file from your project

To use Google/Diary icon:
- Search: "diary icon .ico" on Google
- Download and place in project folder
- Browse to it in "Change Icon" dialog

---

## OPTION 3: Using PowerShell Script (Advanced Users)

If you prefer PowerShell:

### Step 1: Create Shortcut Target
```
powershell -ExecutionPolicy Bypass -File "D:\Kishore Anna Project\Diary Assistant Combined General VSCode\launch-diary.ps1"
```

### Step 2: Create Desktop Shortcut
1. Right-click Desktop → "New" → "Shortcut"
2. Paste the command above
3. Name: `Smart Diary`
4. Finish

**Note:** Ensure PowerShell execution policy allows scripts (usually it does)

---

## USAGE

### Starting Your Application
1. **Double-click the "Smart Diary" shortcut on your desktop**
2. A command window will appear showing the startup process
3. Visual Studio Code will open with your project
4. The application will automatically start
5. Your browser will open to: `http://localhost:3001`

### What You'll See

**Phase 1 - Initialization (2-3 seconds):**
```
============================================================================
         DIARY ASSISTANT - Smart Application Launcher
============================================================================

Project: D:\Kishore Anna Project\Diary Assistant Combined General VSCode
Time: 04/08/2026 2:30:15 PM

============================================================================
Step 1: Opening project in Visual Studio Code...
============================================================================
```

**Phase 2 - Starting App (5-10 seconds):**
```
============================================================================
Step 2: Launching Diary Assistant application...
============================================================================

Running: npm run electron:dev

The application will start in a few moments...
Press Ctrl+C in the terminal to stop the application.
```

**Phase 3 - Ready:**
- VS Code shows your project files
- Browser opens with Diary Assistant UI
- Application is fully functional
- Microphone working
- Can create entries, use AI features, etc.

---

## TROUBLESHOOTING

### Issue 1: "Project directory not found"
**Cause:** Project path is wrong
**Fix:** Check that the path exists:
```
D:\Kishore Anna Project\Diary Assistant Combined General VSCode
```
Verify all folder names match exactly (including spaces)

### Issue 2: "Node.js is not installed"
**Cause:** Node.js not installed or not in Windows PATH
**Fix:**
1. Download from: https://nodejs.org/ (LTS version)
2. Install with default settings
3. Restart your computer
4. Try again

### Issue 3: "Visual Studio Code is not installed"
**Cause:** VS Code not installed or not added to PATH
**Fix:**
1. Download from: https://code.visualstudio.com/
2. During installation, check: ☑ "Add to PATH"
3. Restart your computer
4. Try again

### Issue 4: "Failed to start the application"
**Cause:** Dependencies not installed or other error
**Fix:**
1. Open Command Prompt
2. Run:
   ```
   cd "D:\Kishore Anna Project\Diary Assistant Combined General VSCode"
   npm install
   npm run electron:dev
   ```
3. Check error messages in terminal
4. Try the shortcut again

### Issue 5: Shortcut won't run / Permission denied
**Cause:** Windows security or execution policy
**Fix:**
1. Right-click shortcut → Properties
2. Click "Advanced" button
3. Check: ☑ "Run as administrator"
4. Apply and OK

---

## QUICK REFERENCE

### Batch File Location
```
D:\Kishore Anna Project\Diary Assistant Combined General VSCode\launch-diary.bat
```

### Shortcut Target Command
```
cmd /c "D:\Kishore Anna Project\Diary Assistant Combined General VSCode\launch-diary.bat"
```

### Application URL (After Launch)
```
http://localhost:3001
```

### Stop the Application
- Close the browser, or
- Press Ctrl+C in the command window

---

## ADVANCED CUSTOMIZATION

### Edit the Batch File
To modify startup behavior:

1. Right-click `launch-diary.bat`
2. Select: "Edit with Notepad"
3. Make changes, save (Ctrl+S)

**Common Customizations:**
- Change `npm run electron:dev` to `npm run build` (build only, no run)
- Add `pause` at the end to keep window open
- Change timeout values

### Create Multiple Shortcuts
You can create shortcuts with different names/icons pointing to:
- `launch-diary.bat` (production run)
- `npm run build` (build only)
- `npm run preview` (preview production build)

---

## FINAL CHECKLIST

Before creating the shortcut, verify:

- ✅ Node.js installed: `node --version` shows v22.x.x or higher
- ✅ VS Code installed: Can launch `code` from command line
- ✅ Project folder exists: `D:\Kishore Anna Project\Diary Assistant Combined General VSCode`
- ✅ Project dependencies installed: Folder contains `node_modules`
- ✅ dev command works: `npm run electron:dev` launches the app

---

## SUPPORT

For issues or questions:

1. Check the troubleshooting section above
2. Review error messages in the command window
3. Verify all prerequisites are installed

**Happy coding! 🎯**
