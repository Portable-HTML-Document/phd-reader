const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');
const myMenu = require('./js/menu');
const utility = require('./js/utility');

const menu = Menu.buildFromTemplate(myMenu.template);
Menu.setApplicationMenu(menu);
// Export menu to edit
myMenu.setMenu(Menu.getApplicationMenu());

let win;

const createWindow = () => {

    win = new BrowserWindow({
        icon: utility.getIconPath(),
        width: 800,
        height: 800,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true
        }
    });

    // Opens the file passed as an argument in the terminal, or by dragging it over the executable
    const args = process.argv.slice(app.isPackaged ? 1 : 2);

    if (args.length > 0) {
        myMenu.loadFile.load(args[0], win, menu);
    } else {
        win.loadFile(path.join(__dirname, 'pages', 'index.html'));
    }

    myMenu.setWin(win);

    win.on('closed', () => {
        closeApp();
    });

    // Zoom with numpad
    win.webContents.on('before-input-event', (event, input) => {
        if (input.type === 'keyDown' && input.control && input.code === 'NumpadAdd') {
            win.webContents.setZoomFactor(win.webContents.getZoomFactor() * 1.1);
        } else if (input.type === 'keyDown' && input.control && input.code === 'NumpadSubtract') {
            win.webContents.setZoomFactor(win.webContents.getZoomFactor() * 0.9);
        } else if (input.type === 'keyDown' && input.control && input.code === 'Numpad0') {
            win.webContents.setZoomFactor(1.0);
        }
    });
}

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    })

})

app.on('window-all-closed', async () => {
    closeApp();
})

async function closeApp() {
    await myMenu.loadFile.onExit();
    if (process.platform !== 'darwin') app.quit();
}

myMenu.setCloseAppFunction(closeApp);