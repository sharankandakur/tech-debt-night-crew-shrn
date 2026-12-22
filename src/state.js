const fs = require('fs');
const path = require('path');
const { log } = require('./logger');

const STATE_FILE = path.join(__dirname, '../state/checkpoint.json');

function saveState(state) {
    try {
        const tempFile = `${STATE_FILE}.tmp`;
        fs.writeFileSync(tempFile, JSON.stringify(state, null, 2));
        fs.renameSync(tempFile, STATE_FILE);
        log('Gatekeeper', 'SaveState', 'Checkpoint updated atomically.');
    } catch (err) {
        log('Gatekeeper', 'SaveState', `Error saving state: ${err.message}`);
        throw err;
    }
}

function loadState() {
    if (!fs.existsSync(STATE_FILE)) {
        return { queue: [], completed: [] };
    }
    // Force read file to ensure latest version is loaded after each atomic write
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
}

module.exports = { saveState, loadState };
