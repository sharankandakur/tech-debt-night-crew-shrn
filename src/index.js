const { scout } = require('./scout');
const { fixer } = require('./fixer');
const { reporter } = require('./reporter');
const { log } = require('./logger');

async function run(dryRun = false) {
    log('Gatekeeper', 'Scheduler', 'Starting shift loop.');

    while (true) {
        log('Gatekeeper', 'Scheduler', 'Heartbeat: Checking for tasks.');

        try {
            await scout();
            await fixer();
            await reporter();
            
            log('Gatekeeper', 'Scheduler', 'Loop complete. Waiting for next cycle.');
            if (dryRun) break;
            await new Promise(resolve => setTimeout(resolve, 15 * 60 * 1000)); // 15 minutes
        } catch (err) {
            log('Gatekeeper', 'Scheduler', `Error in loop: ${err.message}`);
            if (dryRun) break;
            await new Promise(resolve => setTimeout(resolve, 60 * 1000)); // Wait 1 min on error
        }
    }
}

if (require.main === module) {
    const isDryRun = process.argv.includes('--dry-run');
    run(isDryRun).catch(console.error);
}
