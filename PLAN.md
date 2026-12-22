# Tech Debt Night Crew Project Plan

This project implements a Node.js agent team using the Omega framework to automate tech debt reduction.

## Architecture
- **Project Structure**: A TypeScript Node.js project.
- **Agents**:
    - **Scout**: Scans the repository for issues (using ESLint/static analysis) and writes to `state/checkpoint.json`.
    - **Fixer**: Reads from `state/checkpoint.json`, invokes `tirion` as a subprocess to fix issues, and verifies results.
    - **Gatekeeper & Reporter**: Oversees the process, manages state, handles commit/PR logic, and writes `reports/morning-report.md`.
- **State Management**: Atomic writes to `state/checkpoint.json`.
- **Logging**: Timestamped `runs/night-shift.log`.
- **Execution**: Scheduled loop (15–20 minutes) for 6+ hours of unattended operation.

## Implementation Steps
1. **Initialize Project**: Create `package.json`, `tsconfig.json`, and directory structure (`state/`, `reports/`, `runs/`, `src/`).
2. **Install Dependencies**: `@future-agi/omega-core`, `@future-agi/omega-sdk`, `@future-agi/omega-memory`, `dotenv`.
3. **Core Infrastructure**:
    - Implement logging utility.
    - Implement state management logic with atomic file writes.
    - Implement the scheduler loop.
4. **Build Agents**:
    - `Scout`: Implement scanning logic (fallback to ESLint).
    - `Fixer`: Implement subprocess worker using `tirion`.
    - `Gatekeeper`: Implement state machine and reporting logic.
5. **Documentation**:
    - Create `README.md` with setup/usage instructions.
    - Create `.env.example`.
6. **Verification**: Run tests to ensure agents handle failures and resume correctly from checkpoints.

## Pull-the-Plug Test
- Start the agent loop.
- Kill the process during the Fixer agent's work.
- Restart the agent.
- Verify it resumes from the specific interrupted step without re-scanning or re-fixing completed issues.
