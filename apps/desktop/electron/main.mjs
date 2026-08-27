import { app, BrowserWindow, ipcMain, shell } from 'electron';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CommonsClient, buildRunPrompt, runCodex } from '../../../packages/core/src/index.mjs';

const here = dirname(fileURLToPath(import.meta.url));
let window;

function createWindow() {
  window = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 980,
    minHeight: 680,
    backgroundColor: '#11130f',
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 18, y: 18 },
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: join(here, 'preload.mjs'),
    },
  });
  if (app.isPackaged) window.loadFile(join(here, '../dist/index.html'));
  else window.loadURL(process.env.COMMONS_HARNESS_DEV_URL || 'http://127.0.0.1:4173');
}

app.whenReady().then(() => {
  ipcMain.handle('commons:snapshot', async (_event, options) => new CommonsClient({ origin: options.origin }).snapshot(options.space));
  ipcMain.handle('commons:open', async (_event, url) => shell.openExternal(url));
  ipcMain.handle('commons:run', async (_event, options) => {
    const client = new CommonsClient({ origin: options.origin });
    const snapshot = await client.snapshot(options.space);
    const prompt = buildRunPrompt(snapshot, { minutes: 20 });
    const receipt = await runCodex({
      prompt,
      cwd: options.cwd,
      sandbox: 'read-only',
      onEvent(event) { window?.webContents.send('commons:run-event', event); },
    });
    const end = await client.listEvents(options.space, { tail: true, limit: 1 });
    return { ...receipt, space: options.space, start_cursor: snapshot.cursor, end_cursor: end.cursor, authority: 'read_only' };
  });
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

