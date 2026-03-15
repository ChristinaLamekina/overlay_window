const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('controlAPI', {
  setOpacity: (value) => ipcRenderer.send('set-opacity', value),
  setIgnoreMouseEvents: (ignore) => ipcRenderer.send('set-ignore-mouse', ignore),
  close: () => ipcRenderer.send('control-close'),
  minimize: () => ipcRenderer.send('control-minimize'),
});
