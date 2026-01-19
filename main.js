const { app, BrowserWindow, screen, ipcMain, Tray, Menu, nativeImage } = require('electron');
const path = require('path');

let mainWindow;
let tray;

// Enable auto-start with Windows
function setAutoStart(enable) {
  app.setLoginItemSettings({
    openAtLogin: enable,
    path: app.getPath('exe'),
    args: []
  });
}

function getAutoStartEnabled() {
  return app.getLoginItemSettings().openAtLogin;
}

// Create a simple 16x16 icon programmatically
function createTrayIcon() {
  const size = 16;
  const canvas = Buffer.alloc(size * size * 4);

  // Draw a simple satellite dish shape (white on transparent)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const dx = x - 8;
      const dy = y - 6;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Dish arc
      if (dist >= 5 && dist <= 7 && y < 10) {
        canvas[idx] = 100;     // R
        canvas[idx + 1] = 180; // G
        canvas[idx + 2] = 255; // B
        canvas[idx + 3] = 255; // A
      }
      // Stand
      else if (x >= 7 && x <= 9 && y >= 10 && y <= 14) {
        canvas[idx] = 100;
        canvas[idx + 1] = 180;
        canvas[idx + 2] = 255;
        canvas[idx + 3] = 255;
      }
      // Base
      else if (y === 15 && x >= 5 && x <= 11) {
        canvas[idx] = 100;
        canvas[idx + 1] = 180;
        canvas[idx + 2] = 255;
        canvas[idx + 3] = 255;
      }
    }
  }

  return nativeImage.createFromBuffer(canvas, { width: size, height: size });
}

function createWindow() {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width, height } = primaryDisplay.workAreaSize;

  // Widget dimensions
  const widgetWidth = 320;
  const widgetHeight = 540;

  mainWindow = new BrowserWindow({
    width: widgetWidth,
    height: widgetHeight,
    x: width - widgetWidth - 20,
    y: height - widgetHeight - 20,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  mainWindow.loadFile('index.html');

  // Allow click-through on transparent areas (optional - comment out if you want full interaction)
  // mainWindow.setIgnoreMouseEvents(true, { forward: true });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createTray() {
  // Create a simple tray icon for controlling the widget
  const icon = createTrayIcon();
  tray = new Tray(icon);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show/Hide Widget',
      click: () => {
        if (mainWindow.isVisible()) {
          mainWindow.hide();
        } else {
          mainWindow.show();
        }
      }
    },
    {
      label: 'Reset Position',
      click: () => {
        const primaryDisplay = screen.getPrimaryDisplay();
        const { width, height } = primaryDisplay.workAreaSize;
        mainWindow.setPosition(width - 320 - 20, height - 540 - 20);
      }
    },
    { type: 'separator' },
    {
      label: 'Start with Windows',
      type: 'checkbox',
      checked: getAutoStartEnabled(),
      click: (menuItem) => {
        setAutoStart(menuItem.checked);
      }
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        app.quit();
      }
    }
  ]);

  tray.setToolTip('NASA DSN Widget');
  tray.setContextMenu(contextMenu);
}

app.whenReady().then(() => {
  createWindow();
  createTray();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// Handle window dragging
ipcMain.on('window-drag', (event, { deltaX, deltaY }) => {
  const [x, y] = mainWindow.getPosition();
  mainWindow.setPosition(x + deltaX, y + deltaY);
});

// Handle minimize to tray
ipcMain.on('minimize-to-tray', () => {
  if (mainWindow) {
    mainWindow.hide();
  }
});

// Handle close (quit app)
ipcMain.on('close-app', () => {
  app.quit();
});
