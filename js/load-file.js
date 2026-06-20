const { BrowserWindow } = require('electron');
const unzipper = require('unzipper');
const os = require('node:os');
const path = require('path');
const fs = require('fs');
const express = require('express');

let tempFolder;
let httpServer;
let port;
let winInfo;

async function load(file, win, menu) {
    try {
        // Case a new file is opened
        await closeServer();

        // Create temporary folder
        tempFolder = path.join(os.tmpdir(), 'phd-reader-temp-files', Date.now().toString());
        console.log(`temporary folder: "${tempFolder}"`);

        // Delete if already exists
        fs.rmSync(tempFolder, { recursive: true, force: true });

        // Unzip and...
        unzipper.Open.file(file).then(d => d.extract({ path: tempFolder }).then(
            () => {
                // Create a server
                const app = express();
                const staticPath = path.join(tempFolder, 'site');
                app.use(express.static(staticPath));
                httpServer = app.listen();
                port = httpServer.address().port;
                let url = `http://localhost:${port}`;
                console.log('server running on ' + url);
                win.loadURL(url).then(() => {
                    // To avoid returning to a deleted site
                    win.webContents.navigationHistory.clear();
                });
                showFileSubmenu(menu);
            }
        ));
    } catch (error) {
        console.log(error);
    }
};

async function loadInfo() {
    closeInfo();

    const appInfoHTML = path.join(__dirname, '..', 'pages', 'info.html');
    const infoHTML = path.join(tempFolder, 'info.html');
    const infoJSON = path.join(tempFolder, 'info.json');

    if (fs.existsSync(infoJSON)) {
        // Copy the info.html file to the same folder as the info.json of the open phd
        fs.copyFile(appInfoHTML, infoHTML, (error) => {
            if (error) {
                console.error(error);
            }
        });

        winInfo = new BrowserWindow({
            icon: path.join(__dirname, '..', '/assets/icon64.png'),
            width: 700,
            height: 600,
            maximizable: false,
            resizable: false,
            minimizable: false,
            alwaysOnTop: true,
            webPreferences: {
                nodeIntegration: false,
                contextIsolation: true
            }
        });
        winInfo.setMenu(null);
        winInfo.loadFile(infoHTML);

        winInfo.on('closed', () => {
            winInfo = null;
        });
    } else {
        console.log(`${infoJSON} not exists`);
    }
};

function showFileSubmenu(menu) {
    menu.getMenuItemById('submenu-info').enabled = true;
    menu.getMenuItemById('submenu-close').enabled = true;
}

function hideFileSubmenu(menu) {
    menu.getMenuItemById('submenu-info').enabled = false;
    menu.getMenuItemById('submenu-close').enabled = false;
}

function deleteTempFolder() {
    if (tempFolder) {
        fs.rmSync(tempFolder, { recursive: true, force: true });
        console.log(`deleted folder: "${tempFolder}"`);
    }
}

// Close server and delete temporary folder
function closeServer() {
    closeInfo();

    return new Promise((resolve, reject) => {
        if (!httpServer) {
            return resolve();
        }

        console.log('closing server on port ' + port);
        httpServer.close(err => {
            if (err) {
                return reject(err);
            }
            console.log('server closed');
            deleteTempFolder();
            httpServer = null;
            resolve();
        });
    });
}

function closeInfo() {
    if (winInfo) {
        winInfo.close();
        winInfo = null;
    }
}

async function closeFile(win, menu) {
    hideFileSubmenu(menu);
    await closeServer();
    win.loadFile(path.join(__dirname, '..', 'pages', 'index.html')).then(() => {
        // To avoid returning to a deleted site
        win.webContents.navigationHistory.clear();
    });
}

async function onExit() {
    await closeServer();
}

module.exports = { load, loadInfo, onExit, closeFile };