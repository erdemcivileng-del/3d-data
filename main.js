const { app, BrowserWindow } = require('electron');
const path = require('path');
const express = require('express');

let mainWindow;
let server;

function createWindow(port) {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    title: "3D Data Visualizer",
    autoHideMenuBar: true, // Üst menüyü gizle
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow.loadURL(`http://localhost:${port}`);
  
  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

app.on('ready', () => {
  // Express server başlat (Dinamik port bul)
  const expApp = express();
  
  // Uygulamanın bulunduğu dizini (index.html, css, js, data, assets vb.) sun
  expApp.use(express.static(__dirname));
  
  server = expApp.listen(0, '127.0.0.1', () => {
    const port = server.address().port;
    console.log(`Server started on http://127.0.0.1:${port}`);
    createWindow(port);
  });
});

app.on('window-all-closed', function () {
  if (server) {
    server.close();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
