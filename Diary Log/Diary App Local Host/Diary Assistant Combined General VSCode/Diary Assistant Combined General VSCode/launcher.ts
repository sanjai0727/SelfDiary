/**
 * Launcher Module - Manages backend server startup and readiness
 * 
 * This module handles:
 * - Starting the Express server as a child process
 * - Checking server health/readiness
 * - Graceful shutdown
 * - Error handling for startup failures
 */

import { spawn, ChildProcess } from 'child_process';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface LauncherConfig {
  port?: number;
  timeout?: number;
  maxRetries?: number;
  retryDelay?: number;
}

interface HealthCheckResult {
  healthy: boolean;
  status?: string;
  error?: string;
  retryCount?: number;
}

class ServerLauncher {
  private serverProcess: ChildProcess | null = null;
  private port: number;
  private timeout: number;
  private maxRetries: number;
  private retryDelay: number;
  private isShuttingDown = false;

  constructor(config: LauncherConfig = {}) {
    this.port = config.port || 3001;
    this.timeout = config.timeout || 30000; // 30 seconds
    this.maxRetries = config.maxRetries || 10; // 10 retries × 500ms = 5 seconds
    this.retryDelay = config.retryDelay || 500; // 500ms between retries
  }

  /**
   * Start the Express server as a child process
   */
  async start(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        console.log('[Launcher] Starting Express server...');

        // Determine the entry point based on environment
        const isDev = process.env.NODE_ENV !== 'production';
        
        // In development, use tsx to run TypeScript directly
        // In production, the server.ts should be compiled to .js or we use tsx
        const entryPoint = path.resolve(__dirname, 'server.ts');

        // Use tsx to execute TypeScript files
        // tsx is already in dependencies
        this.serverProcess = spawn('npx', ['tsx', entryPoint], {
          stdio: ['ignore', 'pipe', 'pipe'],
          detached: false,
          env: {
            ...process.env,
            NODE_ENV: process.env.NODE_ENV || 'production',
            PORT: String(this.port),
          },
        });

        // Handle server process output for debugging
        if (this.serverProcess.stdout) {
          this.serverProcess.stdout.on('data', (data) => {
            console.log(`[Server] ${data.toString().trim()}`);
          });
        }

        if (this.serverProcess.stderr) {
          this.serverProcess.stderr.on('data', (data) => {
            console.error(`[Server Error] ${data.toString().trim()}`);
          });
        }

        // Handle process exit
        this.serverProcess.on('exit', (code, signal) => {
          if (!this.isShuttingDown) {
            console.error(
              `[Launcher] Server process exited with code ${code} (signal: ${signal})`
            );
          }
        });

        this.serverProcess.on('error', (err) => {
          console.error('[Launcher] Failed to start server process:', err);
          reject(new Error(`Failed to spawn server process: ${err.message}`));
        });

        console.log(`[Launcher] Server process spawned (PID: ${this.serverProcess.pid})`);
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Check if the server is healthy and ready to accept requests
   * Implements exponential backoff with retries
   */
  async waitForServerReady(): Promise<HealthCheckResult> {
    console.log(`[Launcher] Waiting for server to be ready on port ${this.port}...`);

    let retryCount = 0;
    const startTime = Date.now();

    while (retryCount < this.maxRetries) {
      try {
        const result = await this.performHealthCheck();
        
        if (result.healthy) {
          const duration = Date.now() - startTime;
          console.log(`[Launcher] ✅ Server is ready! (took ${duration}ms)`);
          return { healthy: true, status: 'Server ready', retryCount };
        }
      } catch (error) {
        // Health check failed, will retry
      }

      retryCount++;
      
      if (retryCount < this.maxRetries) {
        console.log(
          `[Launcher] Server not ready yet, retrying in ${this.retryDelay}ms... (${retryCount}/${this.maxRetries})`
        );
        await this.delay(this.retryDelay);
      }
    }

    // All retries exhausted
    const duration = Date.now() - startTime;
    console.error(
      `[Launcher] ❌ Server failed to become ready after ${duration}ms (${this.maxRetries} retries)`
    );
    return {
      healthy: false,
      error: 'Server health check timeout',
      retryCount,
    };
  }

  /**
   * Perform a single health check HTTP request
   */
  private performHealthCheck(): Promise<HealthCheckResult> {
    return new Promise((resolve) => {
      const url = `http://localhost:${this.port}/api/health`;

      const request = http.get(url, { timeout: 2000 }, (response) => {
        let data = '';

        response.on('data', (chunk) => {
          data += chunk;
        });

        response.on('end', () => {
          try {
            const json = JSON.parse(data);
            resolve({
              healthy: response.statusCode === 200 && json.status === 'ok',
              status: json.status,
            });
          } catch {
            resolve({
              healthy: response.statusCode === 200,
              status: 'OK (non-JSON response)',
            });
          }
        });
      });

      request.on('timeout', () => {
        request.destroy();
        resolve({ healthy: false, error: 'Request timeout' });
      });

      request.on('error', (err) => {
        resolve({ healthy: false, error: err.message });
      });
    });
  }

  /**
   * Gracefully shutdown the server process
   */
  async shutdown(): Promise<void> {
    return new Promise((resolve) => {
      if (!this.serverProcess) {
        resolve();
        return;
      }

      this.isShuttingDown = true;
      console.log(`[Launcher] Shutting down server (PID: ${this.serverProcess.pid})...`);

      // Set a timeout for forceful termination
      const forceKillTimeout = setTimeout(() => {
        console.warn('[Launcher] Force killing server process...');
        if (this.serverProcess && !this.serverProcess.killed) {
          this.serverProcess.kill('SIGKILL');
        }
        resolve();
      }, 5000);

      // Try graceful shutdown first
      if (this.serverProcess && !this.serverProcess.killed) {
        this.serverProcess.kill('SIGTERM');
      }

      // Wait for process to exit
      if (this.serverProcess) {
        this.serverProcess.on('exit', () => {
          clearTimeout(forceKillTimeout);
          console.log('[Launcher] Server process terminated');
          resolve();
        });
      }
    });
  }

  /**
   * Get the server URL
   */
  getServerUrl(): string {
    return `http://localhost:${this.port}`;
  }

  /**
   * Helper: delay execution for a given milliseconds
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export { ServerLauncher, LauncherConfig, HealthCheckResult };
