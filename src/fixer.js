require('dotenv/config');
const { log } = require('./logger');
const { loadState, saveState } = require('./state');
const { execSync } = require('child_process');
const path = require('path');

async function fixer() {
    const state = loadState();
    const issue = state.queue.find(q => q.status === 'pending');

    if (!issue) {
        log('Fixer', 'Fix', 'No issues to fix.');
        return;
    }

    log('Fixer', 'Fix', `Attempting to fix: ${issue.id} in ${issue.file}`);

    try {
        const targetRepo = process.env.TARGET_REPO_PATH || './target-repo';
        // Invoke tirion as worker
        const fixCommand = `tirion --prompt "Fix ${issue.rule} in ${issue.file}"`;
        const output = execSync(fixCommand, { timeout: 300000, encoding: 'utf8' });
        log('Fixer', 'Fix', `Output: ${output}`);

        // Verify fix
        execSync(`node --check ${path.join(targetRepo, issue.file)}`);

        issue.status = 'fixed';
        saveState(state);
        log('Fixer', 'Fix', `Successfully fixed issue: ${issue.id}`);
    } catch (err) {
        log('Fixer', 'Fix', `Failed to fix ${issue.id}: ${err.message}`);
        issue.status = 'failed';
        saveState(state);
    }
}

module.exports = { fixer };
