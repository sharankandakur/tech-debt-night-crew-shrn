# Submission Prep

## Demo Video Script
- 0:00 - Introduction to Tech Debt Night Crew.
- 0:30 - Configuration via `.env` (SonarQube integration).
- 1:00 - Running `npm start`: Scout finds issues, Fixer applies them via `tirion`, Gatekeeper updates report.
- 1:30 - Pull-the-plug test: Force crash during a fix; restart shows resume.
- 2:00 - Review morning report and quality gate status.

## X / LinkedIn Draft
"Automated my night shift tech debt! 🚀 Building an autonomous 'Tech Debt Night Crew' with SonarQube & Omega. It scouts issues, fixes them with Tirion, and reports back in the morning. Built for the @FutureAGI_ Night Shift hackathon! #AI #DevOps #SonarQube"

## Feedback
- Tirion's subprocess timeout handling is crucial.
- Omega's state management is simple but effective for crash recovery.
- ESLint flat config in v10+ requires care with CommonJS.
