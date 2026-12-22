require('dotenv/config');
const { log } = require('./logger');
const { loadState } = require('./state');
const fs = require('fs');
const path = require('path');
const axios = require('axios');

async function reporter() {
    const state = loadState();
    const reportPath = path.join(__dirname, '../reports/morning-report.md');
    
    let qualityGate = 'Skipped — env not configured';
    if (process.env.SONARQUBE_API_URL && process.env.SONARQUBE_TOKEN && process.env.SONARQUBE_PROJECT_KEY) {
        try {
            const response = await axios.get(`${process.env.SONARQUBE_API_URL}/api/qualitygates/project_status?projectKey=${process.env.SONARQUBE_PROJECT_KEY}`, {
                headers: { 'Authorization': `Bearer ${process.env.SONARQUBE_TOKEN}` }
            });
            qualityGate = response.data.projectStatus.status;
        } catch (err) {
            log('Gatekeeper', 'Report', `Failed to fetch Quality Gate: ${err.message}`);
            qualityGate = 'Error';
        }
    }
    
    let report = '# Morning Report\n\n';
    report += `Quality Gate: ${qualityGate}\n`;
    report += `Issues Scanned: ${state.queue.length}\n`;
    report += `Issues Fixed: ${state.queue.filter(i => i.status === 'fixed').length}\n`;
    report += `Issues Failed: ${state.queue.filter(i => i.status === 'failed').length}\n\n`;
    report += '## What went wrong / needs review\n';
    report += state.queue.filter(i => i.status === 'failed').map(i => `- Issue ${i.id} (${i.rule}) in ${i.file} failed to fix.`).join('\n') || 'None.';

    fs.writeFileSync(reportPath, report);
    log('Gatekeeper', 'Report', 'Report generated.');
}

module.exports = { reporter };
