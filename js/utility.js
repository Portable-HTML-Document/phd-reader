const path = require('path');

function getIconPath() {
    switch (process.platform) {
        case "linux":
            return path.join(__dirname, '..', 'assets/linux/icons/512x512.png');
            break;
        case "darwin":
            return path.join(__dirname, '..', 'assets/icon.icns');
            break;
        default:
            return path.join(__dirname, '..', 'assets/icon.ico');
    }
}

module.exports = { getIconPath };