/**
 * ControlerGameWindows — Preload Seguro (Electron)
 * Desenvolvedor: Leonardo Marcelino e Inteligência artificial
 */

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('cgwDesktop', {
  isDesktopApp: true,
  getSystemStatus: () => ipcRenderer.invoke('cgw:get-system-status')
});
