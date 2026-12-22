# Architecture
- **Scout**: Fetches open issues from SonarQube API or performs local ESLint/static scan if unavailable.
- **Fixer**: Calls `tirion` to apply fixes, verifies syntax, and commits changes.
- **Gatekeeper/Reporter**: Manages atomic state (checkpointing), Quality Gate reports, and orchestrates the shift loop.

# Setup
1. `npm install`
2. Copy `.env.example` to `.env` and set variables.
3. `npm start`

# Crash Recovery
The agent saves state to `state/checkpoint.json` after every step using an atomic rename pattern. To recover from a crash:
1. Restart the process.
2. The agent reads `state/checkpoint.json` and resumes from the last unfinished task.

# Pull-the-Plug Test
Run `node src/index.js`, interrupt it, and restart to verify resumed operation from the checkpointed state.
