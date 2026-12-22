require('dotenv/config');
const { log } = require('./logger');
const { loadState, saveState } = require('./state');
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

async function fixer() {
    const state = loadState();
    const issue = state.queue.find(q => q.status === 'pending');

    if (!issue) {
        log('Fixer', 'Fix', 'No issues to fix.');
        return;
    }

    const MAX_FIXES = parseInt(process.env.MAX_FIXES_PER_SHIFT || '6');
    const fixAttempts = state.queue.filter(q => q.status === 'fixed' || q.status === 'failed').length;

    if (fixAttempts >= MAX_FIXES) {
        log('Fixer', 'Fix', `Max fix attempts reached (${MAX_FIXES}). Skipping.`);
        return;
    }

    log('Fixer', 'Fix', `Attempting to fix: ${issue.id} in ${issue.file}`);

    try {
        const targetRepo = process.env.TARGET_REPO_PATH || './target-repo';
        // Use full path for tirion
        const fixCommand = `tirion --prompt "Fix ${issue.rule} in ${issue.file}"`;
        const output = execSync(fixCommand, { timeout: 120000, encoding: 'utf8' });
        log('Fixer', 'Fix', `Output: ${output}`);

        // Verify fix
        const filePath = path.resolve(targetRepo, issue.file);
        execSync(`node --check ${filePath}`);
        execSync(`npx eslint ${filePath} --fix`);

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
