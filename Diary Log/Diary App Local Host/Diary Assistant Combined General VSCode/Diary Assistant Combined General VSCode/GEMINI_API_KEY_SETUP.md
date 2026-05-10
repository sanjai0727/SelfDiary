# Gemini API Key Setup & Troubleshooting Guide

## Issues Fixed ✅

### 1. **Environment Variable Misconfiguration**
- **Problem**: `vite.config.ts` was defining `process.env.GEMINI_API_KEY` but the code looked for `VITE_GEMINI_API_KEY`
- **Solution**: Updated to properly define `VITE_GEMINI_API_KEY` with correct VITE_ prefix
- **Impact**: Build-time API key injection now works correctly

### 2. **Improved API Key Resolution**
- **Problem**: API key lookup was too basic and didn't handle all scenarios
- **Solution**: Enhanced `getGeminiKey()` in `gemini.ts` to check:
  1. localStorage (user-configured)
  2. import.meta.env.VITE_GEMINI_API_KEY (build-time)
  3. process.env.VITE_GEMINI_API_KEY (fallback)
  4. Better error logging
- **Impact**: More reliable API key detection

### 3. **App Initialization Warning**
- **Problem**: Users wouldn't know if API key wasn't set until they tried voice/analyzer
- **Solution**: Added warning on app startup if API key is missing
- **Impact**: Users get immediate feedback in settings

## How to Use in EXE 🚀

### Option 1: Set API Key in Settings (Persistent) ⭐ **RECOMMENDED**

1. **Open the EXE and go to Settings** (gear icon)
2. **Find "Gemini AI Configuration" section** (blue card)
3. **Paste your Gemini API Key** in the text field
4. **Key is automatically saved** to local storage
5. **Restart the app** - key will persist
6. Use voice features normally

### Option 2: Set via Environment Variable (Build-Time)

For developers building the EXE:

```bash
# Before building, set the environment variable
set VITE_GEMINI_API_KEY=your_api_key_here

# Build the app
npm run build

# Then package with electron-builder
npm run electron:build
```

The API key will be embedded at build time.

## Getting Your Gemini API Key 🔑

1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Click "Get API Key"
3. Create a new API key
4. Copy and paste it into the Settings in the Diary app

## Troubleshooting Voice & Analyzer Issues 🔧

### Voice Features Not Working?

**Symptom**: Voice button doesn't work or gives API error

**Debug Steps**:
1. Open DevTools (F12)
2. Check Console tab for these messages:
   - ✅ **Success**: `✅ Using Gemini API Key successfully`
   - ❌ **Error**: `❌ GEMINI_API_KEY is empty...`

**Solutions**:
- [ ] Go to Settings → Paste Gemini API Key → Restart app
- [ ] If you see "API_KEY_MISSING" modal during voice input, enter key there
- [ ] Check that API key is correct (not accidentally truncated)
- [ ] Try a different API key (quota limit?)

### Analyzer Not Working?

**Symptom**: Smart log analysis fails after voice input

**Debug Steps**:
1. Check Console: Should see `✅ Using Gemini API Key successfully` before error
2. Verify API key in Settings shows: "✓ AI Key is configured and active"

**Solutions**:
- [ ] Same as Voice issues above
- [ ] Check Google quota: [Google Cloud Console](https://console.cloud.google.com/)
- [ ] Ensure API key has "Google Generative AI" access enabled

### localStorage Not Persisting?

**Symptom**: API key disappears after restart (Electron only)

**Debug Steps**:
```bash
# Clear all storage (Windows)
cd %APPDATA%/Diary Assistant Combined General
rm -r storage.json  # or similar files
```

**Solutions**:
- [ ] Ensure app has write permissions to user data folder
- [ ] Try setting API key again and immediately use voice feature
- [ ] Restart app completely (close from taskbar)

## For EXE vs Web App

### In EXE (Electron):
- API key stored in **electron user data folder** (persistent)
- Check: `%APPDATA%\Roaming\Diary Assistant Combined General\` (Windows)
- Survives app restarts ✅

### In Web Browser:
- API key stored in **browser localStorage** (persistent per domain)
- Survives page refresh ✅
- Clears if browser data is cleared ⚠️

## Environment Variables Reference

### For Development:

Create a `.env` file in project root:
```
VITE_GEMINI_API_KEY=your_key_here
```

### For Production (EXE Build):

Option A: Override via build command
```bash
VITE_GEMINI_API_KEY=your_key_here npm run electron:build
```

Option B: After build, set in Settings UI

## Technical Details 📋

### Modified Files:

1. **vite.config.ts**
   - Changed from `process.env.GEMINI_API_KEY` → `VITE_GEMINI_API_KEY`
   - Ensures vars are exposed to client code at build time

2. **src/services/gemini.ts**
   - Enhanced `getGeminiKey()` with better fallback logic
   - Added detailed console logging
   - Improved error messages

3. **src/App.tsx**
   - Added startup check for API key
   - Shows warning if not configured
   - Guides user to Settings

## Quick Reference 📚

| Feature | Requires API Key | Storage | Persistent |
|---------|------------------|---------|-----------|
| Voice Input | ❌ No | Local | Yes |
| Smart Analysis | ✅ **YES** | localStorage | Yes (after set once) |
| Voice + Analysis | ✅ **YES** | localStorage | Yes (after set once) |
| Manual Log Entry | ❌ No | Local | Yes |

## Questions?

If voice/analyzer still doesn't work:
1. **Check Console** (F12 → Console tab)
2. **Verify API Key** in Settings shows as "configured and active"
3. **Test with manual text** first before using voice
4. **Check quota** at Google Cloud Console
5. **Restart app completely** (close and reopen)

---

Last Updated: April 6, 2026
API Provider: Google Generative AI (Gemini)
