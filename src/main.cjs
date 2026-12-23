const { app, BrowserWindow, Menu, shell, session } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const SERVER_IP = '155.138.215.74';
const PROFILES = [
  { id: 'direccao', label: 'Direção', port: 8444 },
  { id: 'secretaria', label: 'Secretaria', port: 8445 },
  { id: 'professor', label: 'Professor', port: 8446 },
  { id: 'financeiro', label: 'Financeiro', port: 8447 },
  { id: 'encarregado', label: 'Encarregado', port: 8448 },
];
const ADMIN_URL = `https://${SERVER_IP}:8443/`;
const PROFILE_URLS = new Map(PROFILES.map(profile => [profile.id, `https://${SERVER_IP}:${profile.port}/`]));
const ALLOWED_ORIGINS = new Set([...PROFILE_URLS.values()].map(value => new URL(value).origin));
const LAUNCHER_PATH = path.join(__dirname, 'renderer', 'index.html');
const LAUNCHER_URL = pathToFileURL(LAUNCHER_PATH).href;
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
].join('; ');

let mainWindow;

function setPanel(profileId) {
  const url = PROFILE_URLS.get(profileId);
  const profile = PROFILES.find(item => item.id === profileId);
  if (!url || !profile || !mainWindow) return;
  mainWindow.setTitle(`EDUCORE Escola — ${profile.label}`);
  mainWindow.loadURL(url).catch(error => console.error('Falha ao abrir o painel:', error.message));
}

function showLauncher() {
  if (!mainWindow) return;
  mainWindow.setTitle('EDUCORE Escola');
  mainWindow.loadFile(LAUNCHER_PATH).catch(error => console.error('Falha ao abrir o seletor:', error.message));
}

function createMenu() {
  const template = [
    {
      label: 'Painéis',
      submenu: [
        { label: 'Escolher perfil', accelerator: 'CmdOrCtrl+1', click: showLauncher },
        { type: 'separator' },
        ...PROFILES.map((profile, index) => ({
          label: profile.label,
          accelerator: `CmdOrCtrl+${index + 2}`,
          click: () => setPanel(profile.id),
        })),
        { type: 'separator' },
        {
          label: 'Super administrador (abrir na web)',
          click: () => shell.openExternal(ADMIN_URL),
        },
      ],
    },
    {
      label: 'Ajuda',
      submenu: [
        { label: 'Abrir portal EDUCORE', click: showLauncher },
        { type: 'separator' },
        { role: 'about' },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 900,
    minHeight: 620,
    show: false,
    backgroundColor: '#f4f7fb',
    autoHideMenuBar: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
    },
  });

  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url === ADMIN_URL) shell.openExternal(ADMIN_URL);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, target) => {
    if (target === LAUNCHER_URL) return;
    try {
      const parsed = new URL(target);
      if (parsed.protocol === 'https:' && ALLOWED_ORIGINS.has(parsed.origin)) return;
    } catch {
      // Invalid URLs are rejected below.
    }
    event.preventDefault();
  });
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if ((input.control || input.meta) && input.shift && ['I', 'J', 'C'].includes(input.key.toUpperCase())) {
      event.preventDefault();
    }
  });
  mainWindow.on('closed', () => { mainWindow = null; });
  showLauncher();
}

app.whenReady().then(() => {
  app.setName('EDUCORE Escola');
  if (process.platform === 'win32') app.setAppUserModelId('mz.educore.escola');
  session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => callback(false));
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    let trusted = false;
    try { trusted = ALLOWED_ORIGINS.has(new URL(details.url).origin); } catch { /* file:// launcher */ }
    if (trusted && details.resourceType === 'mainFrame') {
      callback({ responseHeaders: { ...details.responseHeaders, 'Content-Security-Policy': [CSP] } });
      return;
    }
    callback({ responseHeaders: details.responseHeaders });
  });
  createMenu();
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
