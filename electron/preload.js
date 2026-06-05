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
  closeWidget: () => ipcRenderer.invoke('widget:close'),

  // V3: Memory & Learning Engine
  saveMemory: (type, content, context, tags) => ipcRenderer.invoke('memory:save', { type, content, context, tags }),
  recallMemories: (query, type, limit) => ipcRenderer.invoke('memory:recall', { query, type, limit }),
  getAllMemories: () => ipcRenderer.invoke('memory:getAll'),
  deleteMemory: (id) => ipcRenderer.invoke('memory:delete', { id }),
  compressMemories: (settings) => ipcRenderer.invoke('memory:compress', { settings }),
  extractMemories: (userMessage, aiResponse) => ipcRenderer.invoke('memory:extract', { userMessage, aiResponse }),
  detectPatterns: (data) => ipcRenderer.invoke('patterns:detect', data),
  generateMorningBrief: (state, patterns) => ipcRenderer.invoke('learning:morningBrief', { state, patterns }),
  generateWeeklyReview: (state, patterns) => ipcRenderer.invoke('learning:weeklyReview', { state, patterns }),
  getInsights: (patterns, state) => ipcRenderer.invoke('learning:insights', { patterns, state }),

  // V5: Predictive Analytics & Scraper Matcher
  getPredictiveData: (data) => ipcRenderer.invoke('predictive:get-forecasts', data),
  getFreelanceLeads: (niche) => ipcRenderer.invoke('job:get-leads', { niche }),
  analyzeJobLead: (jobDescription, brandProfile) => ipcRenderer.invoke('job:analyze', { jobDescription, brandProfile })
});
