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
