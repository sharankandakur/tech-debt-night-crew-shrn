require('dotenv/config');
const { scout } = require('./scout');
const { fixer } = require('./fixer');
const { reporter } = require('./reporter');
const { log } = require('./logger');
const fs = require('fs');
const path = require('path');

async function run(dryRun = false) {
    log('Gatekeeper', 'Scheduler', 'Starting shift loop.');

    // Reset state for clean test/start
    const STATE_FILE = path.join(__dirname, '../state/checkpoint.json');
    fs.writeFileSync(STATE_FILE, JSON.stringify({ queue: [], completed: [] }, null, 2));

    const shiftHours = Number.parseFloat(process.env.SHIFT_HOURS || '6.5');
    const intervalMinutes = Number.parseInt(process.env.SHIFT_INTERVAL_MINUTES || '15', 10);
    const endTime = Date.now() + shiftHours * 60 * 60 * 1000;

    while (Date.now() < endTime) {
        log('Gatekeeper', 'Scheduler', 'Heartbeat: Checking for tasks.');

        try {
            await scout();
            await fixer();
            await reporter();
            
            log('Gatekeeper', 'Scheduler', 'Loop complete. Waiting for next cycle.');
            if (dryRun) break;
            await new Promise(resolve => setTimeout(resolve, intervalMinutes * 60 * 1000));
        } catch (err) {
            log('Gatekeeper', 'Scheduler', `Error: ${err.message}`);
            if (dryRun) break;
            await new Promise(resolve => setTimeout(resolve, 60 * 1000)); // Wait 1 min on error
        }
    }
    log('Gatekeeper', 'Scheduler', 'Shift complete.');
}

if (require.main === module) {
    const isDryRun = process.argv.includes('--dry-run');
    run(isDryRun).catch(console.error);
}
