require('dotenv/config');
const { log } = require('./logger');
const { loadState, saveState } = require('./state');
const { execSync } = require('child_process');
const axios = require('axios'); // Note: Need to install axios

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
            log('Scout', 'Scan', `SonarQube API failed: ${err.message}. Falling back to local scan.`);
        }
    }

    if (detectedIssues.length === 0) {
        try {
            const eslintOutput = execSync(`npx eslint ${targetRepo} --format json`, { encoding: 'utf8' });
            const files = JSON.parse(eslintOutput);
            for (const file of files) {
                for (const message of file.messages) {
                    detectedIssues.push({
                        id: `${file.filePath}-${message.line}-${message.ruleId}`,
                        file: file.filePath,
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
