const { dialog, session } = require('electron');
const loadFile = require('./load-file');
const path = require('path');

let win;
let menu;
let closeApp;

const openDialogFilters = [{ name: 'PHD files', extensions: ['phd', 'zip'] }];

const template = [
    ...(process.platform === 'darwin'
        ? [{ role: 'appMenu' }]
        : []),
    {
        role: 'fileMenu',
        submenu: [
            {
                label: 'Open',
                click: async () => {
                    dialog.showOpenDialog({ properties: ['openFile'], filters: openDialogFilters }).then(
                        (v) => {
                            if (!v.canceled) {
                                loadFile.load(v.filePaths[0], win, menu);
                            }
                        }, (e) => {
                            console.log(e);
                        }
                    );
                },
                accelerator: 'CommandOrControl+O'
            },
            {
                id: 'submenu-info',
                label: 'Info',
                enabled: false,
                click: async () => {
                    loadFile.loadInfo();
                },
                accelerator: 'CommandOrControl+I'
            },
            {
                id: 'submenu-close',
                label: 'Close',
                enabled: false,
                click: async () => {
                    loadFile.closeFile(win, menu);
                },
                accelerator: 'CommandOrControl+K'
            },
            {
                id: 'submenu-close',
                label: 'Exit',
                click: async () => {
                    closeApp();
                },
            }
        ]
    },
    {
        label: 'Edit',
        submenu: [
            {
                label: 'Clear Storage Data',
                click: async () => {
                    session.defaultSession.clearStorageData().then(() => {
                        console.log('storage data has been erased');
                    });
                },
                accelerator: 'CommandOrControl+D'
            }
        ]
    },
    { role: 'viewMenu' },
    {
        label: 'Help',
        submenu: [
            {
                label: 'PHD Documentation',
                click: async () => {
                    loadFile.load(path.join(__dirname, '..', 'phd_files', 'phd-documentation.phd'), win, menu);
                }
            }
        ]
    }
];

function setWin(windows) {
    win = windows;
}

function setMenu(appMenu) {
    menu = appMenu;
}

function setCloseAppFunction(close) {
    closeApp = close;
}

module.exports = { template, setWin, loadFile, setMenu, setCloseAppFunction };