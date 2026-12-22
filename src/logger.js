const fs = require('fs');
const path = require('path');

const LOG_FILE = path.join(__dirname, '../runs/night-shift.log');

function log(agent, step, message) {
    const timestamp = new Date().toISOString();
    const logLine = `${timestamp} | [${agent}] | [${step}] | ${message}\n`;
    fs.appendFileSync(LOG_FILE, logLine);
}

module.exports = { log };
