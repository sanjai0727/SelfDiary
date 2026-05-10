# 📋 Full Guide: Install Java 21 & Build APK

## ✅ Prerequisites
- Windows 10/11
- ~500 MB free disk space
- Internet connection

---

## **STEP 1: Download Java 21**

### Option A: Using Browser (Easiest)

1. **Open your browser** and go to:
   ```
   https://adoptium.net/temurin/releases/download/jdk-21.0.3+9/OpenJDK21U-jdk_x64_windows_hotspot_21.0.3_9.zip
   ```

2. **Click "Download"** - the ZIP file will start downloading (~180 MB)

3. **Wait for download** to complete (check your Downloads folder)

### Option B: Using Command Line

**Open PowerShell and run:**

```powershell
$url = "https://adoptium.net/temurin/releases/download/jdk-21.0.3+9/OpenJDK21U-jdk_x64_windows_hotspot_21.0.3_9.zip"
$dest = "C:\java21.zip"
$ProgressPreference = "Continue"
Write-Host "Downloading Java 21... (this will take 2-3 minutes)"
Invoke-WebRequest -Uri $url -OutFile $dest -TimeoutSec 600
Write-Host "Download complete! File saved to: $dest"
ls -lh $dest
```

**Expected output:**
```
Download complete! File saved to: C:\java21.zip
Mode                 LastWriteTime         Length Name
----                 ---------------------  ------ ----
-a---  04-07-2026 15:00            180 MB  java21.zip
```

---

## **STEP 2: Extract Java 21**

### Option A: Using File Explorer (Easiest)

1. **Press `Windows Key + E`** to open File Explorer

2. **Navigate to Downloads folder** or wherever you saved `java21.zip`

3. **Right-click** on `java21.zip`

4. **Select "Extract All..."**

5. **Click "Browse"** and select:
   ```
   C:\Java
   ```
   *(Create "Java" folder if it doesn't exist)*

6. **Click "Extract"** - wait for extraction to complete (~30 seconds)

7. **After extraction**, you should see:
   ```
   C:\Java\jdk-21.0.3+9\
   ```

### Option B: Using PowerShell

```powershell
Write-Host "Creating Java folder..."
New-Item -ItemType Directory -Path "C:\Java" -Force | Out-Null

Write-Host "Extracting Java 21..."
Expand-Archive -Path "C:\java21.zip" -DestinationPath "C:\Java" -Force

Write-Host "Extraction complete!"
Get-ChildItem -Path "C:\Java" | Select-Object Name
```

**Expected output:**
```
Extraction complete!
Name
----
jdk-21.0.3+9
```

---

## **STEP 3: Verify Java Installation**

### Open PowerShell and run:

```powershell
$javaPath = "C:\Java\jdk-21.0.3+9\bin\java.exe"
if (Test-Path $javaPath) {
    Write-Host "✅ Java 21 found at: $javaPath"
    & $javaPath -version
} else {
    Write-Host "❌ Java 21 not found! Check extraction folder"
}
```

**Expected output:**
```
✅ Java 21 found at: C:\Java\jdk-21.0.3+9\bin\java.exe
openjdk version "21.0.3" 2023-09-19
OpenJDK Runtime Environment Temurin-21.0.3+9
OpenJDK 64-Bit Server VM Temurin-21.0.3+9
```

---

## **STEP 4: Set JAVA_HOME Environment Variable**

### Option A: Using Environment Variables GUI (Easiest)

1. **Press `Windows Key`** and search for **"Environment Variables"**

2. **Click "Edit the system environment variables"**

3. **Click "Environment Variables..."** button (bottom right)

4. **Under "User variables for [YourUsername]"**, click **"New..."**

5. **Variable name:**
   ```
   JAVA_HOME
   ```

6. **Variable value:**
   ```
   C:\Java\jdk-21.0.3+9
   ```

7. **Click "OK"** three times to save

8. **Restart PowerShell/Command Prompt** for changes to take effect

### Option B: Using PowerShell (Automatic)

```powershell
# Set JAVA_HOME for current user
[Environment]::SetEnvironmentVariable("JAVA_HOME", "C:\Java\jdk-21.0.3+9", "User")
Write-Host "✅ JAVA_HOME set to: C:\Java\jdk-21.0.3+9"

# Verify
$env:JAVA_HOME
```

**Expected output:**
```
✅ JAVA_HOME set to: C:\Java\jdk-21.0.3+9
C:\Java\jdk-21.0.3+9
```

---

## **STEP 5: Verify JAVA_HOME Setup**

### Open a **NEW PowerShell window** and run:

```powershell
$env:JAVA_HOME
```

**Expected output:**
```
C:\Java\jdk-21.0.3+9
```

If you don't see output, **restart PowerShell completely**.

---

## **STEP 6: Build the APK**

### Navigate to Android project:

```powershell
cd "c:\Diary Assistant Combined General VSCode\android"
```

### Run the build command:

```powershell
.\gradlew.bat clean assembleDebug -x lint
```

**This will take 5-10 minutes. You'll see:**

```
Welcome to Gradle 8.14.3!

Here are the highlightsof this release:
...
BUILD SUCCESSFUL in 2m 30s
```

### Once complete, check for the APK:

```powershell
Get-Item "c:\Diary Assistant Combined General VSCode\android\app\build\outputs\apk\debug\app-debug.apk" | Select-Object FullName, Length, LastWriteTime
```

**Expected output:**
```
FullName      : C:\Diary Assistant Combined General VSCode\android\app\build\outputs\apk\debug\app-debug.apk
Length        : 7950000
LastWriteTime : 07-04-2026 15:30:45
```

---

## **STEP 7: Copy APK to Release Folder**

```powershell
Copy-Item -Path "c:\Diary Assistant Combined General VSCode\android\app\build\outputs\apk\debug\app-debug.apk" `
          -Destination "c:\Diary Assistant Combined General VSCode\release\app-debug-latest.apk" `
          -Force

Write-Host "✅ APK copied to release folder"
ls "c:\Diary Assistant Combined General VSCode\release\app-debug-latest.apk"
```

**Expected output:**
```
✅ APK copied to release folder

Mode                 LastWriteTime         Length Name
----                 ---------------------  ------ ----
-a---  07-04-2026 15:30       7950000          app-debug-latest.apk
```

---

## **Complete Automated Script**

If you want to do all steps at once, copy and run this:

```powershell
# ============================================
# COMPLETE JAVA 21 + APK BUILD SCRIPT
# ============================================

# STEP 1-2: Download and Extract (if needed)
$javaPath = "C:\Java\jdk-21.0.3+9\bin\java.exe"
if (-not (Test-Path $javaPath)) {
    Write-Host "🔄 Downloading Java 21..."
    $url = "https://adoptium.net/temurin/releases/download/jdk-21.0.3+9/OpenJDK21U-jdk_x64_windows_hotspot_21.0.3_9.zip"
    $dest = "C:\java21.zip"
    New-Item -ItemType Directory -Path "C:\Java" -Force | Out-Null
    Invoke-WebRequest -Uri $url -OutFile $dest -TimeoutSec 600
    Write-Host "📦 Extracting Java 21..."
    Expand-Archive -Path $dest -DestinationPath "C:\Java" -Force
}

# STEP 3: Set JAVA_HOME
[Environment]::SetEnvironmentVariable("JAVA_HOME", "C:\Java\jdk-21.0.3+9", "User")
Write-Host "✅ JAVA_HOME set"

# STEP 4: Build APK
Write-Host "🏗️ Building APK (this takes 5-10 minutes)..."
cd "c:\Diary Assistant Combined General VSCode\android"
.\gradlew.bat clean assembleDebug -x lint

# STEP 5: Verify and Copy
$apkPath = "c:\Diary Assistant Combined General VSCode\android\app\build\outputs\apk\debug\app-debug.apk"
if (Test-Path $apkPath) {
    Write-Host ""
    Write-Host "✅ BUILD SUCCESSFUL!"
    Get-Item $apkPath | Select-Object @{Name='File';Expression={$_.Name}}, @{Name='Size (MB)';Expression={[math]::Round($_.Length/1MB,2)}}
    
    # Copy to release
    Copy-Item -Path $apkPath -Destination "c:\Diary Assistant Combined General VSCode\release\app-debug-latest.apk" -Force
    Write-Host "📁 APK copied to: c:\Diary Assistant Combined General VSCode\release\app-debug-latest.apk"
} else {
    Write-Host "❌ Build failed! Check output above for errors."
}
```

---

## **🎯 Troubleshooting**

### Problem: "JAVA_HOME not found"
**Solution:** After setting JAVA_HOME, restart PowerShell completely (close and reopen)

### Problem: "Unsupported class file major version 69"
**Solution:** Java 25 is still being used. Verify JAVA_HOME is set:
```powershell
$env:JAVA_HOME
java -version
```

Should show: `jdk-21.0.3`

### Problem: Gradle download stuck
**Solution:** Run with offline mode:
```powershell
cd "c:\Diary Assistant Combined General VSCode\android"
.\gradlew.bat --build-cache clean assembleDebug -x lint
```

### Problem: "Out of memory" during build
**Solution:** Increase heap size:
```powershell
$env:GRADLE_OPTS = "-Xmx4g"
cd "c:\Diary Assistant Combined General VSCode\android"
.\gradlew.bat clean assembleDebug -x lint
```

---

## **📱 Install APK on Phone**

Once build completes:

1. **Transfer APK** to your Android phone
2. **Settings** → **Security** → Allow **Unknown Sources** ✓
3. **Tap APK** → **Install** ✅

---

## **✅ Final Verification**

After build completes, verify the APK:

```powershell
$apk = "c:\Diary Assistant Combined General VSCode\release\app-debug-latest.apk"
if (Test-Path $apk) {
    Write-Host "✅ APK Ready to Install!"
    ls -lh $apk
} else {
    Write-Host "❌ APK not found"
}
```

---

## **Need Help?**

If build fails, check:
- ✅ Java 21 is installed: `java -version`
- ✅ JAVA_HOME is set: `$env:JAVA_HOME`
- ✅ Android SDK is installed
- ✅ Network connection is active for Gradle downloads

**Share the error output** and I can help fix it! 🚀
