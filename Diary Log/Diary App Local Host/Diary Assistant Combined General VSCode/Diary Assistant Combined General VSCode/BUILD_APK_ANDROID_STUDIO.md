# Building APK with Android Studio

## Step-by-Step Guide

### Step 1: Download & Install Android Studio
1. Go to: https://developer.android.com/studio
2. Download **Android Studio** (latest version)
3. Run the installer and follow the prompts
4. Choose "Standard" installation (recommended)
5. Accept default settings for Android SDK, Virtual Device, etc.
6. Launch Android Studio when done

---

### Step 2: Open the Android Project

1. **Launch Android Studio**
2. Click **Open** (or File → Open)
3. Navigate to: `c:\Diary Assistant Combined General VSCode\android`
4. Click **Select Folder** / **Open**
5. Android Studio will load the project (this may take 2-3 minutes on first load)
6. Wait for Gradle sync to complete (bottom status bar shows "Build finished" or similar)

---

### Step 3: Build the APK

1. **Wait for project to fully load** (watch the bottom status bar for "Gradle sync finished")
2. Click menu: **Build** → **Build Bundle(s) / APK(s)** → **Build APK(s)**
3. Android Studio will start the build process (~2-5 minutes)
4. Watch the "Build" tab at the bottom for progress
5. You'll see either:
   - ✅ **"Build completed successfully"** → APK is ready!
   - ❌ Error → See troubleshooting below

---

### Step 4: Locate Your APK

If build succeeded, click **locate** button in the notification or go to:

```
c:\Diary Assistant Combined General VSCode\android\app\build\outputs\apk\release\
```

Look for: **app-release.apk** (or **app-release-signed.apk** if you signed it)

**File size:** Usually ~50-80 MB

---

## Troubleshooting

### Issue: "Gradle sync failed"
**Solution:**
1. Click **File** → **Sync Now**
2. Or wait 1-2 minutes and try building again
3. If still fails, check internet connection (needs to download dependencies)

### Issue: "Build failed" with error
**Solution:**
1. Check the "Build" tab for error message
2. Common fixes:
   - Click **File** → **Invalidate Caches** → **Invalidate and Restart**
   - Or delete folder: `c:\Diary Assistant Combined General VSCode\android\build` and try again

### Issue: Cannot find SDK or tools
**Solution:**
1. Go to **File** → **Settings** (or **Preferences** on Mac)
2. Go to **Appearance & Behavior** → **System Settings** → **Android SDK**
3. Click **Edit** and ensure SDK is located at: `C:\Users\<YourUsername>\AppData\Local\Android\Sdk`
4. Click **Apply** → **OK**
5. Try building again

### Issue: "No module named 'app'"
**Solution:**
1. This means the Android project wasn't properly recognized
2. Try: **File** → **Invalidate Caches / Restart**
3. Close Android Studio and reopen the project

---

## After Building Successfully 🎉

### To Test on an Android Device:

1. **Enable Developer Mode on your phone:**
   - Settings → About Phone → Tap "Build Number" 7 times
   - Go to Settings → Developer Options → Enable USB Debugging

2. **Connect phone via USB cable to computer**

3. **In Android Studio:**
   - Click **Run** → **Run 'app'**
   - Select your phone from device list
   - App will install and launch on your device!

### To Share the APK:

1. The APK file at:
   ```
   c:\Diary Assistant Combined General VSCode\android\app\build\outputs\apk\release\app-release.apk
   ```

2. **Share this file with anyone** - they can install it directly on Android devices

3. Or upload to:
   - Google Play Store (requires developer account: $25 one-time fee)
   - GitHub releases
   - Any file sharing service

---

## What's Included in This APK:

✅ Gemini API key fixes (voice + analyzer working)
✅ Port changed to 3001
✅ All emotion dependencies installed
✅ Latest web code from today's build
✅ Speech recognition for voice input
✅ File system access for data storage

---

## Key Points:

- **First load:** Android Studio may take 5-10 minutes to download dependencies
- **Subscquent builds:** Much faster (1-2 minutes)
- **APK size:** ~50-80 MB (normal for React + dependencies)
- **Minimum Android:** API 24 (Android 7.0) and up
- **No signing:** Default debug key is used (fine for testing/distribution)

---

## Need Help?

If you encounter issues:
1. Check the error message in the Build tab
2. Search the error on Stack Overflow
3. Or provide the error message and I can help troubleshoot!

---

**Estimated time to complete:** 15-30 minutes (including Android Studio download and setup)
