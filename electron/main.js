const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { handleAIRequest } = require('./ai-providers/router');

let mainWindow;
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
  ipcMain.handle('ai:request', async (event, { task, prompt, provider, apiKey, model, baseUrl }) => {
    try {
      return await handleAIRequest({ task, prompt, provider, apiKey, model, baseUrl });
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
