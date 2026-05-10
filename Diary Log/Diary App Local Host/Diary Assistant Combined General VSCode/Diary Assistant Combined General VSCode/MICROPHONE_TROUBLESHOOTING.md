# 🔧 Microphone & Network Error Troubleshooting for EXE

## ✅ Good News!

**Since it works in Chrome preview but not in EXE**, this means:
- ✅ Your Gemini API key is **VALID**
- ✅ Your internet connection is **GOOD**
- ✅ The problem is **EXE-specific permissions only**

---

## 🎤 Fix 1: Enable Microphone in Windows (IMPORTANT!)

### For Windows 10/11:

**Step 1: Allow microphone access globally**
1. **Settings** → **Privacy & Security** → **Microphone**
2. Toggle **Microphone** to **ON** ✓
3. Make sure your **microphone hardware is working**

**Step 2: Allow microphone for the specific app**
1. **Settings** → **Privacy & Security** → **Microphone**
2. Scroll down to **"Allow apps to access your microphone"**
3. Find **"Diary Assistant"** in the list
4. Toggle it **ON** ✓

OR (if not in list):

1. **Settings** → **Apps** → **Installed apps**
2. Search **"Diary Assistant"**
3. Click it → **Permissions**
4. Toggle **Microphone** to **ON** ✓

---

## 🧪 Fix 2: Diagnostic Steps

### Step A: Test Microphone in Windows First

Before testing the app:

1. **Settings** → **System** → **Sound**
2. Scroll to **"Input"** section
3. Find your **microphone** in the list
4. **Speak into the mic**
5. You should see the **volume meter move** ✓

**If meter doesn't move:**
- ❌ Microphone is **broken or disconnected**
- ❌ USB mic? Check if plugged in
- ❌ Built-in mic? May need driver update

### Step B: Test in Browser First

1. Go to: **https://www.example.com/microphone-test** (or any voice test site)
2. Click "Request Microphone"
3. Allow permission in Chrome
4. Speak and see if it works

**If Chrome microphone works but EXE doesn't:**
→ Continue to Step C

### Step C: Restart the EXE with Fresh Permissions

1. **Completely close the EXE** (close from taskbar, not just window)
2. **Wait 5 seconds**
3. **Go to Settings** → **Privacy** → **Microphone**
4. If "Diary Assistant" is listed there, remove it
5. **Reopen the EXE**
6. When it requests microphone access, click **"Allow"**

---

## 🛠️ Fix 3: Advanced Electron Fix

We've updated the EXE to better handle microphone permissions. If you still get "network" error:

### Option A: Clear Electron Cache

1. **Close the EXE completely**
2. **Delete this folder:**
   ```
   C:\Users\[YourUsername]\AppData\Local\Diary Assistant Combined General VSCode
   ```
3. **Reopen the EXE**
4. When prompted, allow microphone access
5. Try voice input again

### Option B: Run EXE as Administrator

1. **Right-click** the EXE file
2. Select **"Run as administrator"**
3. Click **"Yes"** on the UAC prompt
4. Try voice input again

---

## 🔍 Debugging: What "Network" Error Actually Means

**In the EXE context**, "network" error usually means:

| Message | Actual Cause | Fix |
|---------|--------------|-----|
| "network" error | Microphone permission denied | Settings → Allow microphone |
| "network" error | getUserMedia() blocked | Run as admin or restart app |
| Still fails | Microphone hardware issue | Test in Windows Settings →Sound |

---

## 📋 Step-by-Step Fix Process

**Follow these in order:**

1. ✅ **Windows Settings** → Toggle microphone ON globally
2. ✅ **Windows Settings** → Allow "Diary Assistant" app to use microphone
3. ✅ **Test microphone** in Windows Settings → Sound
4. ✅ **Completely close EXE**
5. ✅ **Delete Electron config folder** (see Fix 3 Option A)
6. ✅ **Reopen EXE**
7. ✅ **When prompted**: Click "Allow" for microphone
8. ✅ **Try voice input**

---

## 🎙️ If Still Getting "Network" Error

**Try these**:

1. **Restart Windows completely** (not just sleep/restart app)
2. **Update Windows** to latest version
3. **Update microphone drivers**:
   - Go to Device Manager
   - Find your microphone
   - Right-click → Update driver
   - Restart Windows
4. **Try a different microphone** (if available)

---

## ✅ How to Verify It's Fixed

Once microphone is working:

1. **Open the EXE**
2. **Click "+ ADD TASK"**
3. **Click the green microphone icon** 🎤
4. **Speak for 2-3 seconds** (e.g., "I met with John at the office")
5. **Check results:**
   - ✅ **No "network" error** → Microphone works!
   - ✅ **Text appears** → Speech recognition works!
   - ✅ **"Analyze & Structure" works** → API works!

---

## 🆘 If Nothing Works

**Last resort - use Step-by-Step mode instead:**

1. Open the app → **+ ADD TASK**
2. Select **"Step-by-Step"** tab (instead of Smart AI)
3. Manually type or dictate your entry
4. Click **"Next"** to fill in details
5. Save your entry

This bypasses microphone completely but still works!

---

## 📞 Final Checklist

Before contacting support, verify:

- [ ] Windows microphone is ON globally
- [ ] Diary Assistant app has microphone permission
- [ ] Microphone works in Windows Settings → Sound
- [ ] EXE has been restarted completely
- [ ] Electron cache has been cleared
- [ ] You clicked "Allow" when EXE requested permission
- [ ] Microphone hardware is plugged in / working
- [ ] You tested in Chrome preview (works there)

---

**Once you complete these steps, let me know:**

1. Does the "network" error still appear?
2. Can you see the microphone working in Windows Settings?
3. What happens when you try voice input in the EXE?

Then I can provide more targeted fixes! 🚀
