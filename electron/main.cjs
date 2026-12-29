const { app, BrowserWindow } = require('electron');
const path = require('path');

app.whenReady().then(() => {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    title: 'Gia Phả Việt',
    autoHideMenuBar: true,
  });
  win.loadFile(path.join(__dirname, '../dist/index.html'));
});
