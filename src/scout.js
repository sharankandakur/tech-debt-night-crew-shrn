require('dotenv/config');
const { log } = require('./logger');
const { loadState, saveState } = require('./state');
const path = require('path');
const { ESLint } = require('eslint');
const axios = require('axios');

async function scout() {
    log('Scout', 'Scan', 'Scanning repository for issues...');
    
    const targetRepo = process.env.TARGET_REPO_PATH || './target-repo';
    const sonarUrl = process.env.SONARQUBE_API_URL;
    const sonarToken = process.env.SONARQUBE_TOKEN;
    const sonarProject = process.env.SONARQUBE_PROJECT_KEY;

    let detectedIssues = [];

    if (sonarUrl && sonarToken && sonarProject) {
        try {
            const response = await axios.get(`${sonarUrl}/api/issues/search?componentKeys=${sonarProject}&statuses=OPEN`, {
                headers: { 'Authorization': `Bearer ${sonarToken}` }
            });
            detectedIssues = response.data.issues.map(i => ({ id: i.key, file: i.component, rule: i.rule, message: i.message }));
        } catch (err) {
            log('Scout', 'Scan', `SonarQube API fetch failed: ${err.message}.`);
        }
    } else {
        log('Scout', 'Scan', 'SonarQube env not fully configured, skipping API scan.');
    }

    if (detectedIssues.length === 0) {
        try {
            const eslint = new ESLint({ cwd: path.resolve(targetRepo) });
            const results = await eslint.lintFiles(["**/*.js"]);
            
            for (const result of results) {
                for (const message of result.messages) {
                    detectedIssues.push({
                        id: `${result.filePath}-${message.line}-${message.ruleId}`,
                        file: result.filePath.replace(targetRepo, ''),
                        rule: message.ruleId,
                        message: message.message
                    });
                }
            }
        } catch (err) {
            log('Scout', 'Scan', `Local scan failed: ${err.message}`);
        }
    }

    const state = loadState();
    let newIssuesFound = 0;

    for (const issue of detectedIssues) {
        if (!state.queue.find(q => q.id === issue.id)) {
            state.queue.push({ ...issue, status: 'pending' });
            newIssuesFound++;
        }
    }

    if (newIssuesFound > 0) {
        saveState(state);
        log('Scout', 'Scan', `Queued ${newIssuesFound} new issues.`);
    } else {
        log('Scout', 'Scan', 'No new issues found.');
    }
}

module.exports = { scout };
