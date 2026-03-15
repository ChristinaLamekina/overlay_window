const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

const CONFIG_PATH = path.join(__dirname, 'config.json');
// URL по умолчанию — пример для проверки работы (можно менять через config.json)
const DEFAULT_MAP_URL = 'http://metaforge.app/arc-raiders/map';

function getMapUrl() {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
      if (config.mapUrl && typeof config.mapUrl === 'string') {
        return config.mapUrl.trim();
      }
    }
  } catch (_) {}
  return DEFAULT_MAP_URL;
}

const MAP_URL = getMapUrl(); 

let mapWindow = null;
let controlWindow = null;

function createMapWindow() {
  mapWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    frame: false,
    alwaysOnTop: true,
    resizable: true,
    skipTaskbar: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });
  mapWindow.setOpacity(0.9);
  mapWindow.loadURL(MAP_URL);
  mapWindow.setPosition(0, 0);

  mapWindow.on('closed', () => {
    mapWindow = null;
    stopControlTopInterval();
    if (controlWindow && !controlWindow.isDestroyed()) controlWindow.close();
  });

  mapWindow.on('minimize', () => {
    if (controlWindow && !controlWindow.isDestroyed()) controlWindow.minimize();
  });

  mapWindow.on('restore', () => {
    if (controlWindow && !controlWindow.isDestroyed()) {
      controlWindow.restore();
      mapWindow.setAlwaysOnTop(true, 'normal');
      controlWindow.setAlwaysOnTop(true, 'screen-saver');
      const [x, y] = mapWindow.getPosition();
      controlWindow.setPosition(x, y);
    }
  });

  mapWindow.on('move', () => {
    if (controlWindow && !controlWindow.isDestroyed()) {
      const [x, y] = mapWindow.getPosition();
      controlWindow.setPosition(x, y);
    }
  });

  mapWindow.on('focus', () => {
    if (controlWindow && !controlWindow.isDestroyed()) controlWindow.moveTop();
  });
}

let controlTopInterval = null;

function startControlTopInterval() {
  if (controlTopInterval) return;
  controlTopInterval = setInterval(() => {
    if (!mapWindow || mapWindow.isDestroyed() || !controlWindow || controlWindow.isDestroyed()) {
      if (controlTopInterval) clearInterval(controlTopInterval);
      controlTopInterval = null;
      return;
    }
    if (mapWindow.isFocused()) controlWindow.moveTop();
  }, 300);
}

function stopControlTopInterval() {
  if (controlTopInterval) {
    clearInterval(controlTopInterval);
    controlTopInterval = null;
  }
}

function createControlWindow() {
  controlWindow = new BrowserWindow({
    width: 470,
    height: 72,
    frame: false,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    transparent: true,
    hasShadow: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload-control.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });
  controlWindow.loadFile(path.join(__dirname, 'src', 'control.html'));
  controlWindow.setPosition(mapWindow.getPosition()[0], mapWindow.getPosition()[1]);
  mapWindow.setAlwaysOnTop(true, 'normal');
  controlWindow.setAlwaysOnTop(true, 'screen-saver');
  startControlTopInterval();

  controlWindow.on('closed', () => {
    controlWindow = null;
    stopControlTopInterval();
    if (mapWindow && !mapWindow.isDestroyed()) mapWindow.close();
  });

  controlWindow.on('move', () => {
    if (mapWindow && !mapWindow.isDestroyed() && controlWindow && !controlWindow.isDestroyed()) {
      const [x, y] = controlWindow.getPosition();
      mapWindow.setPosition(x, y);
    }
  });
}

ipcMain.on('set-opacity', (_, value) => {
  if (mapWindow && !mapWindow.isDestroyed()) {
    const opacity = Math.max(0.01, Math.min(1, value / 100));
    mapWindow.setOpacity(opacity);
  }
});

ipcMain.on('set-ignore-mouse', (_, ignore) => {
  if (mapWindow && !mapWindow.isDestroyed()) {
    mapWindow.setIgnoreMouseEvents(ignore, { forward: true });
  }
});

ipcMain.on('control-close', () => {
  if (controlWindow && !controlWindow.isDestroyed()) controlWindow.close();
});

ipcMain.on('control-minimize', () => {
  if (mapWindow && !mapWindow.isDestroyed()) mapWindow.minimize();
});

function createWindows() {
  createMapWindow();
  createControlWindow();
}

app.whenReady().then(createWindows);

app.on('window-all-closed', () => {
  app.quit();
});
