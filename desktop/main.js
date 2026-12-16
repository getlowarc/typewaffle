import { app, BrowserWindow, Menu, nativeTheme, shell } from 'electron';
import path from 'node:path';
import { startServer } from './server.js';

let window;

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (window?.isMinimized()) window.restore();
    window?.focus();
  });

  app.whenReady().then(async () => {
    Menu.setApplicationMenu(null);
    const url = await startServer({
      dataDir: process.env.TYPING_DATA ?? path.join(app.getPath('documents'), 'Typewaffle'),
      openFolder: (dir) => shell.openPath(dir),
    });
    window = new BrowserWindow({
      width: 1360,
      height: 900,
      minWidth: 1000,
      minHeight: 660,
      show: false,
      icon: path.join(import.meta.dirname, 'build', 'icon.ico'),
      backgroundColor: nativeTheme.shouldUseDarkColors ? '#241d19' : '#f3ece0',
    });
    window.webContents.on('before-input-event', (event, input) => {
      if (input.type === 'keyDown' && input.key === 'F11') {
        window.setFullScreen(!window.isFullScreen());
        event.preventDefault();
      }
    });
    window.once('ready-to-show', () => window.show());
    await window.loadURL(url);
  });

  app.on('window-all-closed', () => app.quit());
}
