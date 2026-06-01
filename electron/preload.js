const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  sendAIRequest: (task, prompt, provider, apiKey, model) => 
    ipcRenderer.invoke('ai:request', { task, prompt, provider, apiKey, model }),
  
  saveSetting: (key, value) => ipcRenderer.invoke('settings:set', { key, value }),
  getSetting: (key) => ipcRenderer.invoke('settings:get', { key }),
  
  openExternal: (url) => ipcRenderer.invoke('external:open', { url })
});
