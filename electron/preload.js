const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  sendAIRequest: (task, prompt, provider, apiKey, model, baseUrl, context) => 
    ipcRenderer.invoke('ai:request', { task, prompt, provider, apiKey, model, baseUrl, context }),
  
  saveSetting: (key, value) => ipcRenderer.invoke('settings:set', { key, value }),
  getSetting: (key) => ipcRenderer.invoke('settings:get', { key }),
  
  openExternal: (url) => ipcRenderer.invoke('external:open', { url }),
  
  // V2: PDF parsing & Widget window triggers
  selectAndParsePDF: () => ipcRenderer.invoke('dialog:openFile'),
  openWidget: () => ipcRenderer.invoke('widget:open'),
  closeWidget: () => ipcRenderer.invoke('widget:close')
});
