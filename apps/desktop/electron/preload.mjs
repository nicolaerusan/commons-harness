import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('commonsHarness', {
  cwd: process.cwd(),
  snapshot: (options) => ipcRenderer.invoke('commons:snapshot', options),
  openExternal: (url) => ipcRenderer.invoke('commons:open', url),
  run: (options) => ipcRenderer.invoke('commons:run', options),
  onRunEvent: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on('commons:run-event', listener);
    return () => ipcRenderer.removeListener('commons:run-event', listener);
  },
});
