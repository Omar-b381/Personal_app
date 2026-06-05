const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const pdfParse = require('pdf-parse');
const { handleAIRequest } = require('./ai-providers/router');

let mainWindow;
let widgetWindow = null;
const settingsPath = path.join(app.getPath('userData'), 'settings.json');

// نظام تخزين محلي بسيط وبديل آمن لـ electron-store يتجنب مشاكل التجميع للمكتبات الثنائية
function readSettings() {
  try {
    if (fs.existsSync(settingsPath)) {
      const data = fs.readFileSync(settingsPath, 'utf-8');
      return JSON.parse(data);
    }
  } catch (e) {
    console.error("فشل قراءة الإعدادات:", e);
  }
  return {};
}

function writeSettings(settings) {
  try {
    fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2), 'utf-8');
  } catch (e) {
    console.error("فشل كتابة الإعدادات:", e);
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1300,
    height: 850,
    minWidth: 1024,
    minHeight: 720,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    title: "LifeOS Desktop - وفاء المساعدة الذكية",
    autoHideMenuBar: true,
    backgroundColor: '#0F1117',
    show: false // إظهار النافذة فقط بعد تحميل المحتوى لتجنب الوميض الأبيض
  });

  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    // فتح أدوات المطورين اختيارياً في التطوير
    // mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  // معالجة استرجاع الإعدادات
  ipcMain.handle('settings:get', (event, { key }) => {
    const settings = readSettings();
    return settings[key] !== undefined ? settings[key] : null;
  });

  // معالجة حفظ الإعدادات
  ipcMain.handle('settings:set', (event, { key, value }) => {
    const settings = readSettings();
    settings[key] = value;
    writeSettings(settings);
    return true;
  });

  // معالجة طلبات الذكاء الاصطناعي من الواجهة الأمامية
  ipcMain.handle('ai:request', async (event, { task, prompt, provider, apiKey, model, baseUrl, context }) => {
    try {
      return await handleAIRequest({ task, prompt, provider, apiKey, model, baseUrl, context });
    } catch (error) {
      console.error("خطأ في معالجة طلب الذكاء الاصطناعي:", error);
      throw new Error(error.message);
    }
  });

  // معالجة فتح الروابط الخارجية في المتصفح الافتراضي للمستخدم
  ipcMain.handle('external:open', (event, { url }) => {
    shell.openExternal(url);
    return true;
  });

  // V2: معالجة اختيار وقراءة ملفات PDF
  ipcMain.handle('dialog:openFile', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile'],
      filters: [{ name: 'PDF Documents', extensions: ['pdf'] }]
    });
    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }
    
    const filePath = result.filePaths[0];
    try {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      return {
        fileName: path.basename(filePath),
        text: data.text,
        numpages: data.numpages
      };
    } catch (error) {
      throw new Error(`فشل قراءة ملف PDF: ${error.message}`);
    }
  });

  // V2: معالجة إطلاق وإغلاق نافذة الويدجت الصغير
  ipcMain.handle('widget:open', () => {
    if (widgetWindow) {
      widgetWindow.focus();
      return true;
    }
    
    widgetWindow = new BrowserWindow({
      width: 320,
      height: 485,
      resizable: false,
      frame: false,
      alwaysOnTop: true,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false
      },
      title: "LifeOS Widget",
      backgroundColor: '#0F1117'
    });

    const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
    if (isDev) {
      widgetWindow.loadURL('http://localhost:5173/#/widget');
    } else {
      widgetWindow.loadURL(`file://${path.join(__dirname, '../dist/index.html')}#/widget`);
    }

    widgetWindow.on('closed', () => {
      widgetWindow = null;
    });
    
    return true;
  });

  ipcMain.handle('widget:close', () => {
    if (widgetWindow) {
      widgetWindow.close();
      widgetWindow = null;
    }
    return true;
  });

  // V3: معالجات الذاكرة الذكية
  ipcMain.handle('memory:save', async (event, { type, content, context, tags }) => {
    try {
      const memoryEngine = require('./memory/memory-engine');
      return await memoryEngine.saveMemory(type, content, context, tags);
    } catch (e) {
      console.error('خطأ في حفظ الذاكرة:', e);
      return null;
    }
  });

  ipcMain.handle('memory:recall', async (event, { query, type, limit }) => {
    try {
      const memoryEngine = require('./memory/memory-engine');
      return await memoryEngine.recallMemories(query, type, limit);
    } catch (e) {
      console.error('خطأ في استرجاع الذاكرة:', e);
      return [];
    }
  });

  ipcMain.handle('memory:getAll', async () => {
    try {
      const memoryEngine = require('./memory/memory-engine');
      return await memoryEngine.getAllMemories();
    } catch (e) {
      console.error('خطأ في جلب الذكريات:', e);
      return [];
    }
  });

  ipcMain.handle('memory:delete', async (event, { id }) => {
    try {
      const memoryEngine = require('./memory/memory-engine');
      return await memoryEngine.deleteMemory(id);
    } catch (e) {
      console.error('خطأ في حذف الذاكرة:', e);
      return false;
    }
  });

  ipcMain.handle('memory:compress', async (event, { settings }) => {
    try {
      const memoryEngine = require('./memory/memory-engine');
      return await memoryEngine.compressOldMemories(settings);
    } catch (e) {
      console.error('خطأ في ضغط الذاكرة:', e);
      return false;
    }
  });

  ipcMain.handle('memory:extract', async (event, { userMessage, aiResponse }) => {
    try {
      const memoryEngine = require('./memory/memory-engine');
      return await memoryEngine.extractAndSaveMemories(userMessage, aiResponse);
    } catch (e) {
      console.error('خطأ في استخراج الذكريات:', e);
      return [];
    }
  });

  // V3: معالجات كشف الأنماط
  ipcMain.handle('patterns:detect', async (event, data) => {
    try {
      const patternDetector = require('./memory/pattern-detector');
      return await patternDetector.detectPatterns(data);
    } catch (e) {
      console.error('خطأ في كشف الأنماط:', e);
      return [];
    }
  });

  // V3: معالجات محرك التعلم
  ipcMain.handle('learning:morningBrief', async (event, { state, patterns }) => {
    try {
      const learningEngine = require('./memory/learning-engine');
      return await learningEngine.generateMorningBriefPrompt(state, patterns);
    } catch (e) {
      console.error('خطأ في توليد الملخص الصباحي:', e);
      return '';
    }
  });

  ipcMain.handle('learning:weeklyReview', async (event, { state, patterns }) => {
    try {
      const learningEngine = require('./memory/learning-engine');
      return await learningEngine.generateWeeklyReviewPrompt(state, patterns);
    } catch (e) {
      console.error('خطأ في توليد المراجعة الأسبوعية:', e);
      return '';
    }
  });

  ipcMain.handle('learning:insights', async (event, { patterns, state }) => {
    try {
      const learningEngine = require('./memory/learning-engine');
      return await learningEngine.getProactiveInsights(patterns, state);
    } catch (e) {
      console.error('خطأ في جلب الرؤى الاستباقية:', e);
      return [];
    }
  });

  // V5: معالجات التحليلات التنبؤية والمشاريع
  ipcMain.handle('predictive:get-forecasts', async (event, { transactions, tasks, habitLogs, memories, contacts }) => {
    try {
      const engine = require('./memory/predictive-engine');
      const expenseForecast = engine.forecastExpenses(transactions || []);
      const burnoutPrediction = engine.predictBurnoutTrend(tasks || [], habitLogs || []);
      const memoryNetwork = engine.mapMemoryNetwork(memories || [], contacts || [], tasks || []);
      return { expenseForecast, burnoutPrediction, memoryNetwork };
    } catch (e) {
      console.error('خطأ في تحليلات التوقع:', e);
      return { expenseForecast: null, burnoutPrediction: null, memoryNetwork: null };
    }
  });

  ipcMain.handle('job:get-leads', async (event, { niche }) => {
    try {
      const jobAgent = require('./ai-providers/job-agent');
      return jobAgent.generateMockLeads(niche);
    } catch (e) {
      console.error('خطأ في جلب المشاريع:', e);
      return [];
    }
  });

  ipcMain.handle('job:analyze', async (event, { jobDescription, brandProfile }) => {
    try {
      const jobAgent = require('./ai-providers/job-agent');
      return jobAgent.evaluateLeadMatch(jobDescription, brandProfile);
    } catch (e) {
      console.error('خطأ في تحليل المشروع:', e);
      return null;
    }
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
