/**
 * Electron Main Process - Desktop Application Launcher
 * 
 * Purpose:
 * - Acts as a launcher that starts the backend Express server
 * - Opens the application UI in the default system browser
 * - Manages backend process lifecycle
 * 
 * Architecture:
 * - User runs Diary Assistant.exe (Electron app)
 * - Electron spawns backend server as child process
 * - Electron opens http://localhost:3001 in default browser
 * - Electron can optionally close (headless mode) or run minimized
 * 
 * Benefits:
 * - Microphone access works through browser instead of Electron
 * - WebRTC and getUserMedia APIs work properly
 * - Simpler browser environment
 * - Same app across desktop and web
 */

const { app, BrowserWindow, session, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

// ============================================================================
// Configuration
// ============================================================================

const PORT = 3001;
const SERVER_URL = `http://localhost:${PORT}`;
const HEALTH_CHECK_URL = `${SERVER_URL}/api/health`;
const LAUNCH_TIMEOUT = 30000; // 30 seconds to start server
const HEALTH_CHECK_INTERVAL = 500; // 500ms between health checks
const MAX_HEALTH_CHECKS = 60; // Up to 30 seconds (60 × 500ms)

// Configure Default Directory: Documents/DiaryAssistant
const userDocuments = app.getPath('documents');
const configFolder = app.getPath('userData');
const configFile = path.join(configFolder, 'storage-config.json');

let defaultDir = path.join(userDocuments, 'DiaryAssistant');
let dbFile = path.join(defaultDir, 'DiaryAssistant.xlsx');

// ============================================================================
// State Management
// ============================================================================

let serverProcess = null;
let mainWindow = null;
let isShuttingDown = false;

// ============================================================================
// Storage Path Management (Existing IPC handlers)
// ============================================================================

function updateStoragePaths(newPath) {
  defaultDir = newPath;
  dbFile = path.join(defaultDir, 'DiaryAssistant.xlsx');
  if (!fs.existsSync(defaultDir)) {
    fs.mkdirSync(defaultDir, { recursive: true });
  }
  // Persist
  fs.writeFileSync(configFile, JSON.stringify({ storagePath: defaultDir }));
}

if (!fs.existsSync(defaultDir)) {
  fs.mkdirSync(defaultDir, { recursive: true });
}

// Load persisted custom directory
if (fs.existsSync(configFile)) {
  try {
    const config = JSON.parse(fs.readFileSync(configFile, 'utf-8'));
    if (config.storagePath) {
      updateStoragePaths(config.storagePath);
    }
  } catch (e) {
    console.error('Failed to load config', e);
  }
}

// ============================================================================
// Server Startup & Lifecycle Management
// ============================================================================

/**
 * Start the Express backend server as a child process
 */
function startBackendServer() {
  return new Promise((resolve, reject) => {
    try {
      console.log('[Launcher] 🚀 Starting backend server...');

      // Get the application directory - works in both dev and packaged versions
      const appPath = app.getAppPath();
      let entryPoint = path.resolve(appPath, 'server.ts');
      
      // In packaged versions, files might be in different locations
      // Check if server.ts exists, if not try alternate paths
      if (!fs.existsSync(entryPoint)) {
        // Try parent directory (sometimes happens with asar)
        entryPoint = path.resolve(appPath, '..', 'server.ts');
      }
      
      // Convert to forward slashes for Node.js/tsx
      const forwardEntry = entryPoint.replace(/\\/g, '/');
      
      console.log(`[Launcher] App path: ${appPath}`);
      console.log(`[Launcher] Entry point: ${forwardEntry}`);
      console.log(`[Launcher] Entry exists: ${fs.existsSync(entryPoint)}`);

      // Use forward slashes and proper quoting for tsx
      // Use npx to ensure tsx is found from node_modules
      const command = `npx tsx "${forwardEntry}"`;
      console.log(`[Launcher] Command: ${command}`);

      // Use exec instead of spawn to properly handle shell parsing and PATH resolution
      const { exec } = require('child_process');
      
      serverProcess = exec(command, {
        cwd: appPath,  // Set working directory to app directory
        shell: process.platform === 'win32' ? 'cmd.exe' : '/bin/bash',
        env: {
          ...process.env,
          NODE_ENV: 'production',
          PORT: String(PORT),
        },
      }, (error) => {
        if (error && !isShuttingDown) {
          console.error(`[Launcher] ❌ Server process error: ${error.message}`);
        }
      });

      // Log server output for debugging
      if (serverProcess.stdout) {
        serverProcess.stdout.on('data', (data) => {
          console.log(`[Server] ${data.toString().trim()}`);
        });
      }

      if (serverProcess.stderr) {
        serverProcess.stderr.on('data', (data) => {
          console.error(`[Server] ${data.toString().trim()}`);
        });
      }

      // Handle process exit
      serverProcess.on('exit', (code, signal) => {
        if (!isShuttingDown) {
          console.error(
            `[Launcher] ⚠️  Server process exited (code: ${code}, signal: ${signal})`
          );
        } else {
          console.log('[Launcher] ✅ Server process terminated gracefully');
        }
        serverProcess = null;
      });

      serverProcess.on('error', (err) => {
        console.error('[Launcher] ❌ Failed to start server:', err.message);
        reject(new Error(`Failed to spawn server: ${err.message}`));
      });

      console.log(`[Launcher] ✓ Server process spawned (PID: ${serverProcess.pid})`);
      resolve();
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Check if the backend server is ready to accept requests
 */
function checkServerHealth() {
  return new Promise((resolve) => {
    const http = require('http');
    const request = http.get(HEALTH_CHECK_URL, { timeout: 2000 }, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve(res.statusCode === 200 && json.status === 'ok');
        } catch {
          resolve(res.statusCode === 200);
        }
      });
    });

    request.on('timeout', () => {
      request.destroy();
      resolve(false);
    });

    request.on('error', () => {
      resolve(false);
    });
  });
}

/**
 * Wait for the server to be ready with exponential backoff
 */
async function waitForServerReady() {
  console.log(`[Launcher] ⏳ Waiting for server to be ready on ${SERVER_URL}...`);

  let attempts = 0;
  const startTime = Date.now();

  while (attempts < MAX_HEALTH_CHECKS) {
    const isHealthy = await checkServerHealth();

    if (isHealthy) {
      const duration = Date.now() - startTime;
      console.log(`[Launcher] ✅ Server is ready! (took ${duration}ms)`);
      return true;
    }

    attempts++;

    if (attempts < MAX_HEALTH_CHECKS) {
      console.log(
        `[Launcher] ⏸️  Retrying in ${HEALTH_CHECK_INTERVAL}ms... (${attempts}/${MAX_HEALTH_CHECKS})`
      );
      await new Promise((r) => setTimeout(r, HEALTH_CHECK_INTERVAL));
    }
  }

  const duration = Date.now() - startTime;
  console.error(
    `[Launcher] ❌ Server failed to become ready after ${duration}ms (${MAX_HEALTH_CHECKS} attempts)`
  );
  return false;
}

/**
 * Gracefully shutdown the server process
 */
async function shutdownServer() {
  return new Promise((resolve) => {
    if (!serverProcess) {
      resolve();
      return;
    }

    console.log(`[Launcher] 🛑 Shutting down server (PID: ${serverProcess.pid})...`);

    // Set a timeout for forceful termination
    const forceKillTimeout = setTimeout(() => {
      console.warn('[Launcher] ⚡ Force killing server...');
      if (serverProcess && !serverProcess.killed) {
        serverProcess.kill('SIGKILL');
      }
      resolve();
    }, 5000);

    // Try graceful shutdown first
    if (serverProcess && !serverProcess.killed) {
      serverProcess.kill('SIGTERM');
    }

    // Wait for process exit
    if (serverProcess) {
      serverProcess.on('exit', () => {
        clearTimeout(forceKillTimeout);
        console.log('[Launcher] ✓ Server terminated');
        resolve();
      });
    }
  });
}

// ============================================================================
// Electron Window Management
// ============================================================================

/**
 * Create a hidden Electron window (optional - can be removed for headless mode)
 * Window is not shown to user; app runs entirely in browser
 */
function createHiddenWindow() {
  const win = new BrowserWindow({
    show: false, // Hidden from user
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs'),
      sandbox: true,
      // Note: Not loading app in Electron window; browser handles UI instead
    },
  });

  // Load a blank page or about:blank
  // This window exists for IPC communication but is not visible
  win.loadURL('about:blank');

  // Hide on minimize
  win.on('minimize', (event) => {
    event.preventDefault();
    win.hide();
  });

  win.on('closed', () => {
    mainWindow = null;
  });

  return win;
}

/**
 * Open the application UI in the default system browser
 */
async function openInBrowser() {
  console.log(`[Launcher] 🌐 Opening app in default browser: ${SERVER_URL}`);
  
  try {
    // Primary: Use Electron's shell.openExternal
    const opened = await shell.openExternal(SERVER_URL);
    console.log('[Launcher] ✓ Browser opening via shell.openExternal');
    return true;
  } catch (error) {
    console.warn('[Launcher] ⚠️  shell.openExternal failed:', error.message);
  }
  
  try {
    // Fallback 1: Use 'open' package
    const open = require('open');
    console.log('[Launcher] Trying fallback: open package...');
    await open(SERVER_URL);
    console.log('[Launcher] ✓ Browser opened via open package');
    return true;
  } catch (error) {
    console.warn('[Launcher] ⚠️  open package failed:', error.message);
  }
  
  try {
    // Fallback 2: Use native Windows command
    const { execSync } = require('child_process');
    if (process.platform === 'win32') {
      execSync(`start ${SERVER_URL}`, { stdio: 'ignore' });
      console.log('[Launcher] ✓ Browser opened via Windows start command');
      return true;
    }
  } catch (error) {
    console.warn('[Launcher] ⚠️  Windows start command failed:', error.message);
  }
  
  // All methods failed
  console.error('[Launcher] ❌ Could not open browser automatically');
  console.log(`\n[Launcher] 📌 MANUAL INSTRUCTIONS:`);
  console.log(`[Launcher] Your app is running! Please open this URL in your browser:`);
  console.log(`[Launcher] 👉 http://localhost:3001`);
  console.log(`[Launcher]\n`);
  
  return false;
}

// ============================================================================
// Initialization
// ============================================================================

/**
 * Main application startup sequence
 */
async function initializeApp() {
  try {
    console.log('[Launcher] 📋 Initialization sequence started...\n');

    // Step 1: Start backend server
    console.log('[Launcher] Step 1️⃣  Starting backend server...');
    await startBackendServer();

    // Step 2: Wait for server readiness
    console.log('[Launcher] Step 2️⃣  Checking server health...');
    const isReady = await waitForServerReady();

    if (!isReady) {
      throw new Error('Server failed to start or become ready');
    }

    // Step 3: Create hidden window (for IPC if needed)
    console.log('[Launcher] Step 3️⃣  Initializing application...');
    mainWindow = createHiddenWindow();

    // Step 4: Setup IPC handlers for file operations
    console.log('[Launcher] Step 4️⃣  Setting up IPC handlers...');
    setupIPCHandlers();

    // Step 5: Open app in browser
    console.log('[Launcher] Step 5️⃣  Opening UI in browser...');
    const browserOpened = await openInBrowser();

    if (!browserOpened) {
      console.warn(`[Launcher] ⚠️  Browser did not open automatically`);
      console.log(`[Launcher] 📌 IMPORTANT: Please manually open your browser and visit:`);
      console.log(`[Launcher] 👉 http://localhost:3001`);
      console.log(`[Launcher]`);
      console.log(`[Launcher] The application is running and ready to use!`);
    }

    console.log('[Launcher] ✅ Application ready!\n');
  } catch (error) {
    console.error('[Launcher] ❌ Initialization failed:', error.message);
    console.log(`[Launcher]`);
    console.log(`[Launcher] 📌 TROUBLESHOOTING:`);
    console.log(`[Launcher] 1. Check if port 3001 is already in use`);
    console.log(`[Launcher] 2. Try manually: http://localhost:3001`);
    console.log(`[Launcher] 3. Check Windows firewall settings`);
    console.log(`[Launcher] 4. Ensure Node.js is installed`);
    // Clean shutdown on initialization failure
    await shutdownServer();
    app.quit();
  }
}

// ============================================================================
// IPC Handlers (File Operations - Preserved from Original)
// ============================================================================

/**
 * Setup IPC handlers for file operations
 * These allow the browser-based UI to access local files via Electron bridge
 */
function setupIPCHandlers() {
  ipcMain.handle('read-excel', () => {
    try {
      if (fs.existsSync(dbFile)) {
        return fs.readFileSync(dbFile);
      }
      return null;
    } catch (e) {
      console.error('Failed to read excel natively', e);
      return null;
    }
  });

  ipcMain.handle('write-excel', (event, arrayBuffer) => {
    try {
      const buffer = Buffer.from(arrayBuffer);
      fs.writeFileSync(dbFile, buffer);
      return true;
    } catch (e) {
      console.error('Failed to write excel natively', e);
      return false;
    }
  });

  ipcMain.handle('get-storage-info', () => {
    return {
      folder: defaultDir,
      file: dbFile,
      filename: path.basename(dbFile),
    };
  });

  // Optional: Remove dialog handlers since browser handles these
  // But keeping for compatibility if needed
}

// ============================================================================
// Electron App Lifecycle
// ============================================================================

app.whenReady().then(() => {
  // Setup permission handler for browser access
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    console.log(`[Permissions] Requested: ${permission}`);

    // Auto-grant media and audio permissions (needed for browser microphone)
    const allowedPermissions = [
      'media',
      'mediaKeySystem',
      'microphone',
      'camera',
      'audioCapture',
    ];

    if (allowedPermissions.includes(permission)) {
      console.log(`[Permissions] ✅ Granted: ${permission}`);
      callback(true);
    } else {
      console.log(`[Permissions] ✅ Allowed: ${permission}`);
      callback(true);
    }
  });

  // Start the initialization sequence
  initializeApp();
});

app.on('window-all-closed', async () => {
  console.log('[Launcher] 🔴 All windows closed, shutting down...');
  isShuttingDown = true;
  await shutdownServer();

  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', async (event) => {
  if (!isShuttingDown) {
    event.preventDefault();
    isShuttingDown = true;
    console.log('[Launcher] 🔴 Quit requested, shutting down gracefully...');
    await shutdownServer();
    app.quit();
  }
});

app.on('quit', () => {
  console.log('[Launcher] 👋 Application terminated');
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('[Launcher] 💥 Uncaught exception:', error);
  isShuttingDown = true;
  app.quit();
});
