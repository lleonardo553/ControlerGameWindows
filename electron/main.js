/**
 * ControlerGameWindows — Processo Principal Electron (Windows Desktop)
 * Desenvolvedor: Leonardo Marcelino e Inteligência artificial
 * Data do começo do desenvolvimento: 27/11/2026
 *
 * Proibida a venda deste software. Fontes oficiais:
 *  - https://github.com/lleonardo553/ControlerGameWindows
 *  - https://lleonardo553.netlify.app/
 */

const { app, BrowserWindow, shell, ipcMain } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const { server } = require('../server');

let mainWindow = null;
let bridgeProcess = null;
const APP_PORT = 34567;

function startWindowsBridgeIfAvailable() {
  if (process.platform !== 'win32') return;
  const bridgeScript = path.join(__dirname, '..', 'windows-backend', 'vigem_bridge.py');
  try {
    bridgeProcess = spawn('python', [bridgeScript], {
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true
    });
    bridgeProcess.stdout.on('data', (d) => {
      console.log(`[ViGEmBridge] ${d.toString().trim()}`);
    });
    bridgeProcess.stderr.on('data', (d) => {
      console.warn(`[ViGEmBridge Avisos] ${d.toString().trim()}`);
    });
  } catch (err) {
    console.warn('[ControlerGameWindows] Ponte Python/ViGEmBus opcional não iniciada:', err.message);
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 1024,
    minHeight: 700,
    title: 'ControlerGameWindows — Adaptador de Controle para Windows',
    backgroundColor: '#0b0f19',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadURL(`http://127.0.0.1:${APP_PORT}`);

  // Abrir links externos oficiais no navegador padrão do Windows
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.handle('cgw:get-system-status', () => ({
  platform: process.platform,
  arch: process.arch,
  bridgeRunning: Boolean(bridgeProcess && !bridgeProcess.killed)
}));

app.whenReady().then(() => {
  server.listen(APP_PORT, '127.0.0.1', () => {
    startWindowsBridgeIfAvailable();
    createWindow();
  });
});

app.on('window-all-closed', () => {
  if (bridgeProcess && !bridgeProcess.killed) {
    bridgeProcess.kill();
  }
  server.close();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
