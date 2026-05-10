# Verification & Troubleshooting Guide

## Pre-Deployment Verification

Run these checks before deploying to production:

### 1. Dependency Installation

```bash
npm install
```

**Expected Output**:
```
added XXX packages
npm notice created a lockfile as package-lock.json
```

**Troubleshooting**:
- If fails: Check Node.js version (18+ required)
- If fails: Check npm version (8+ required)
- If fails: Clear npm cache: `npm cache clean --force`

### 2. Frontend Build

```bash
npm run build
```

**Expected**:
- Completes without errors
- Creates `dist/` folder
- Contains `index.html`, `assets/`, etc.
- File sizes reasonable (~1-2 MB total)

**Troubleshooting**:
- If fails: Check for TypeScript errors: `npm run lint`
- If fails: Review build logs for specific errors
- If slow: First build can take 30+ seconds

### 3. Electron Build

```bash
npm run electron:build
```

**Expected**:
- Completes without errors
- Creates `release/Diary Assistant.exe`
- File size ~300 MB
- Builder shows success message

**Troubleshooting**:
- If fails: Ensure `dist/` exists (run build first)
- If fails: Check Electron Builder config in package.json
- If fails: Review detailed error messages

### 4. Manual Testing - Development Mode

```bash
npm run electron:dev
```

**Step-by-Step Verification**:

```
1. Console Output Check
   ✓ [Launcher] 📋 Initialization sequence started...
   ✓ [Launcher] Step 1️⃣ Starting backend server...
   ✓ [Server] Server running on http://localhost:3001
   ✓ [Launcher] ✅ Application ready!

2. Browser Check
   ✓ Default browser opens automatically
   ✓ Opens to http://localhost:3001
   ✓ React app loads (diary UI visible)
   ✓ No console errors (F12 to check)

3. Permission Check
   ✓ Browser asks for microphone permission
   ✓ Can see "Allow" and "Block" buttons
   ✓ Click "Allow" to grant permission

4. Microphone Check
   ✓ Microphone permission granted
   ✓ Can click "Start Recording"
   ✓ Red recording indicator shows
   ✓ Speech is recognized and converted to text
   ✓ Can stop recording and save entry

5. File Storage Check
   ✓ New diary entry appears in table
   ✓ Can export to Excel
   ✓ File saved to Documents/DiaryAssistant/
   ✓ Can reload app and entry is still there

6. Shutdown Check
   ✓ Close browser window (or Electron window)
   ✓ Graceful shutdown begins
   ✓ Backend process terminates
   ✓ No orphaned node processes
```

### 5. Manual Testing - Packaged EXE

```bash
# Navigate to release folder
cd release

# Run the EXE
Diary Assistant.exe
```

**Verification Steps** (Same as Dev Mode):
- [ ] Console visible (if running from terminal)
- [ ] Browser opens automatically
- [ ] App loads correctly
- [ ] Microphone works
- [ ] Diary entry saves
- [ ] Graceful shutdown

---

## Microphone Testing Procedure

### Test 1: Browser Permission
1. Start application
2. Browser asks: "Allow microphone access?"
3. Click "Allow"
4. Check browser DevTools (F12) → Application → Permissions
5. Should show "microphone: granted"

### Test 2: getUserMedia API
1. Open browser DevTools (F12)
2. Go to Console tab
3. Paste this code:
   ```javascript
   navigator.mediaDevices.getUserMedia({ audio: true })
     .then(stream => {
       console.log('✅ Microphone access granted!', stream);
       stream.getTracks().forEach(track => track.stop());
     })
     .catch(error => console.error('❌ Error:', error));
   ```
4. Press Enter
5. Browser may ask for permission again, click "Allow"
6. Should see: `✅ Microphone access granted!`

### Test 3: Speech Recognition
1. Click "Start Recording" button in app
2. Speak clearly into microphone
3. Watch for transcription in real-time
4. Text should appear in the input field
5. Click "Stop Recording"
6. Entry should be completable

### Test 4: Different Browsers

Test in multiple browsers to ensure compatibility:

```
Chrome/Chromium:
  - Open http://localhost:3001
  - Test microphone
  - Should work ✓

Edge:
  - Open http://localhost:3001
  - Test microphone
  - Should work ✓

Firefox:
  - Open http://localhost:3001
  - Test microphone
  - Should work ✓
```

---

## Common Issues & Fixes

### Issue 1: "Port 3001 Already in Use"

**Symptom**:
```
[Server] Error: listen EADDRINUSE: address already in use :::3001
```

**Solution**:
1. **Find what's using port**:
   ```bash
   netstat -ano | findstr :3001
   ```
   
2. **Kill the process** (replace PID with actual number):
   ```bash
   taskkill /PID 12345 /F
   ```
   
3. **Or change port** in electron-main.cjs:
   ```javascript
   const PORT = 3002;  // Change from 3001
   ```
   
4. **Restart application**

### Issue 2: "Server Failed to Become Ready"

**Symptom**:
```
[Launcher] ❌ Server failed to become ready after 30000ms
```

**Possible Causes**:

1. **Backend crashed silently**
   - Check for errors in logs
   - Verify server.ts syntax

2. **Server is slow to start**
   - Try increasing `MAX_HEALTH_CHECKS` in electron-main.cjs
   - Check system resources (RAM, CPU)

3. **Port blocked by firewall**
   - Check Windows Defender Firewall
   - Allow Node.js through firewall

**Solution Steps**:
```bash
# Clear cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install

# Rebuild
npm run build
npm run electron:dev
```

### Issue 3: "Browser Won't Open"

**Symptom**:
```
[Launcher] 🌐 Opening app in default browser...
[Launcher] ✓ Browser opened
# But browser doesn't appear
```

**Possible Causes**:
- No default browser configured
- Browser is already open
- Permissions issue

**Solutions**:

1. **Manually open browser**:
   - Open Chrome, Edge, or Firefox
   - Visit http://localhost:3001

2. **Configure default browser**:
   - Windows Settings → Apps → Default apps
   - Set default browser

3. **Check browser permissions**:
   - Windows Settings → Privacy & Security
   - Make sure browser has permission

### Issue 4: "Microphone Permission Denied"

**Symptom**:
```
Browser asks for permission but grayed out
-or-
getUserMedia error: NotAllowedError
```

**Solutions**:

1. **Grant browser permission**:
   - Click address bar → lock icon
   - Change microphone setting to "Allow"
   - Reload page

2. **Check Windows permission**:
   - Settings → Privacy & Security → Microphone
   - Toggle "Microphone access" ON
   - Toggle "Allow applications to access microphone" ON

3. **Check browser microphone permission**:
   - Chrome/Edge: Settings → Privacy → Microphone
   - Firefox: Preferences → Privacy → Permissions → Microphone
   - Ensure http://localhost:3001 is allowed

4. **Test system microphone**:
   - Windows Settings → Sound
   - Test Microphone input
   - Verify not muted

### Issue 5: "Speech Recognition Not Working"

**Symptom**:
- Microphone permission granted
- "Start Recording" clicked
- No transcription appears
- No errors in console

**Possible Causes**:
- Browser speech recognition API not working
- Audio not being captured
- API timeout

**Solutions**:

1. **Check browser console for errors**:
   - Open DevTools (F12)
   - Look for red error messages
   - Take note of specific errors

2. **Test speech recognition directly**:
   ```javascript
   // In DevTools console
   const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
   recognition.onresult = (event) => {
     console.log('Result:', event.results[0][0].transcript);
   };
   recognition.start();
   // Speak into microphone
   ```

3. **Try different browser**:
   - Edge or Chrome preferred
   - Firefox has different speech API

4. **Restart application**:
   - Close and reopen
   - Retry microphone test

### Issue 6: "Data Not Saving"

**Symptom**:
- Can record diary entries
- Entries disappear on app refresh
- No file created in Documents/DiaryAssistant

**Possible Causes**:
- IPC handler not working
- File system permissions
- Incorrect storage path

**Solutions**:

1. **Check file location**:
   ```bash
   dir %USERPROFILE%\Documents\DiaryAssistant\
   ```
   Should show: `DiaryAssistant.xlsx`

2. **Check IPC communication**:
   - Open DevTools (F12)
   - Console should have no errors from electronAPI calls
   - Check window.electronAPI is defined

3. **Verify storage permissions**:
   - Ensure write permission to Documents folder
   - Try different storage location via settings

4. **Manually check database**:
   - Navigate to Documents/DiaryAssistant/
   - Open DiaryAssistant.xlsx with Excel
   - Verify data is present

---

## Performance Troubleshooting

### Slow Startup (>10 seconds)

**Check Points**:

1. **Measure each stage**:
   - Note timestamps in console output
   - Identify which stage is slow

2. **Stage-by-stage analysis**:
   ```
   Electron startup: 1-2s ✓
   Backend startup: 1-2s
   Health checks: 1-3s (how many retries?)
   Browser launch: 1-2s ✓
   React mount: 1-2s ✓
   ```

3. **If backend startup slow**:
   - First run is slower (dependencies loading)
   - Subsequent runs should be faster
   - Check system resources
   - Try: `npm run build && npm run electron:dev`

### High Memory Usage (>500 MB)

**Check Points**:

1. **Which component uses memory?**
   - Task Manager (Ctrl+Shift+Esc)
   - Look for multiple node.exe processes
   - Check browser memory (DevTools)

2. **Solutions**:
   - Close browser developer tools
   - Close other browser tabs
   - Restart application
   - Restart computer if persistent

### Crashes or Freezes

**Check Points**:

1. **Check Event Viewer**:
   - Windows key → Event Viewer
   - Look for crash logs
   - Note error codes

2. **Check console output**:
   - Run from terminal: `npm run electron:dev`
   - Capture full error output
   - Search for panic/assertion errors

3. **Try safe mode**:
   - Disable browser extensions
   - Try different browser
   - Try on different computer

---

## Log Interpretation Guide

### Success Logs

```
[Launcher] 📋 Initialization sequence started...
[Launcher] Step 1️⃣ Starting backend server...
[Launcher] ✓ Server process spawned (PID: 12345)
[Launcher] Step 2️⃣ Checking server health...
[Launcher] ⏳ Waiting for server to be ready on http://localhost:3001...
[Server] Server running on http://localhost:3001
[Launcher] ✅ Server is ready! (took 1234ms)
[Launcher] Step 3️⃣ Initializing application...
[Launcher] Step 4️⃣ Setting up IPC handlers...
[Launcher] Step 5️⃣ Opening UI in browser...
[Launcher] 🌐 Opening app in default browser: http://localhost:3001
[Launcher] ✓ Browser opened
[Launcher] ✅ Application ready!
```

✅ **Interpretation**: Everything working correctly. Application is ready to use.

### Startup Issue Logs

```
[Launcher] ⏸️ Retrying in 500ms... (45/60)
[Launcher] ⏸️ Retrying in 500ms... (46/60)
[Launcher] ⏸️ Retrying in 500ms... (47/60)
[Launcher] ❌ Server failed to become ready after 30000ms
```

⚠️ **Interpretation**: Backend server taking too long or not starting. Port issue or backend error.

### Crash Logs

```
[Server] Error: listen EADDRINUSE: address already in use :::3001
[Launcher] ❌ Failed to start server: Failed to spawn server: EADDRINUSE
[Launcher] ❌ Initialization failed: Failed to spawn server: ...
```

❌ **Interpretation**: Port 3001 already in use. See Issue 1 above.

---

## Health Check Endpoint

The backend provides a health check endpoint for diagnostics:

```bash
curl http://localhost:3001/api/health
```

**Expected Response**:
```json
{
  "status": "ok",
  "mode": "production",
  "hasDist": true,
  "time": "2026-04-08T10:30:45.123Z"
}
```

**What to Check**:
- `status: "ok"` - Server is running
- `mode` - Should be "production" for packaged app
- `hasDist: true` - Frontend files exist
- `time` - Current server time

**If health check fails**:
```bash
# Returns connection error
curl http://localhost:3001/api/health
# curl: (7) Failed to connect to localhost port 3001
# Means: Backend not running or port wrong
```

---

## Deployment Checklist

Before releasing to users:

### Code Quality
- [ ] No console errors (npm run lint passes)
- [ ] No TypeScript errors
- [ ] All tests pass (if applicable)
- [ ] Code reviewed

### Functionality
- [ ] Microphone works in dev mode
- [ ] Microphone works in packaged EXE
- [ ] Can create diary entries
- [ ] Can export to Excel
- [ ] Graceful shutdown works
- [ ] No orphaned processes

### Performance
- [ ] Startup time < 10 seconds
- [ ] Memory usage < 500 MB
- [ ] Smooth interaction (no freezes)
- [ ] File operations fast

### Security
- [ ] No hardcoded passwords
- [ ] CORS properly configured
- [ ] Input validation in place
- [ ] No sensitive logs exposed

### Packaging
- [ ] EXE builds without errors
- [ ] EXE file size reasonable (~300 MB)
- [ ] Icon displays correctly
- [ ] Can run on fresh Windows install
- [ ] No missing dependencies

### Documentation
- [ ] LAUNCHER_ARCHITECTURE.md complete
- [ ] LAUNCHER_QUICKSTART.md complete
- [ ] User instructions clear
- [ ] Support contact info provided

---

## Quick Reference: Command Cheatsheet

```bash
# Development
npm install                    # Install dependencies
npm run build                 # Build frontend
npm run electron:dev          # Start in dev mode
npm run lint                  # Check TypeScript
npm run clean                 # Clean build artifacts

# Production
npm run electron:build        # Build EXE
npm run electron:build -- -p # Build and publish

# Debugging
npm run electron:dev          # Run with logging
# Then in browser: F12 → Console for logs

# Troubleshooting
npm cache clean --force       # Clear npm cache
rm -rf node_modules           # Remove modules
npm install                   # Reinstall
npm run build && npm run electron:build  # Full rebuild
```

---

## Escalation Path

If issues persist after troubleshooting:

1. **Collect information**:
   - Complete console output
   - Steps to reproduce
   - Error messages verbatim
   - System info (Windows version, Node version)

2. **Check logs**:
   - Run: `npm run electron:dev > debug.log 2>&1`
   - Send debug.log file

3. **Test on different system**:
   - Try on different Windows PC
   - Try different browser
   - Try different network

4. **Reset application**:
   - Uninstall EXE
   - Delete Documents/DiaryAssistant/
   - Fresh install and retry

5. **Contact support**:
   - Provide all information above
   - Share EXE if possible
   - Be ready for remote debugging

---

## Performance Benchmarks

Typical metrics on modern Windows 10/11 PC:

| Metric | Expected | Warning | Critical |
|--------|----------|---------|----------|
| **Startup Time** | 4-6s | 8-10s | >15s |
| **Memory (Idle)** | 250-300 MB | 400-500 MB | >600 MB |
| **Memory (Recording)** | 300-400 MB | 500-600 MB | >700 MB |
| **Health Check** | <1s | 2-3s | >5s |
| **Backend Load (idle)** | <5% CPU | 10-20% CPU | >50% CPU |
| **Browser Load (idle)** | <5% CPU | 10-20% CPU | >50% CPU |

---

**Last Updated**: April 2026  
**Tested On**: Windows 10, Windows 11  
**Node Version**: 18+  
**Electron Version**: 41.0.3
