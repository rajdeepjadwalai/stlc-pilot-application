# STLC Pilot Application

A simple React and Vite defect-management application for exercising the full software testing lifecycle. Playwright tests live in the same repository.

## Features

- Defect dashboard with totals by status
- Defect creation form
- Search and status filtering
- Responsive layout
- Playwright functional and accessibility tests
- Chromium, Firefox, and WebKit projects
- HTML and JUnit XML reporting
- GitHub Actions CI workflow

## Setup

```powershell
npm install
npx playwright install
npm run dev
```

Open the local URL printed by Vite.

## Commands

```powershell
npm run dev          # Start development server
npm run build        # Build production bundle
npm run lint         # Run Oxlint
npm run lint:eslint  # Run ESLint
npm test             # Build and run Playwright tests
npm run test:headed  # Run tests with visible browsers
npm run test:ui      # Open Playwright UI mode
npm run test:chromium
npm run report       # Show the latest HTML report
```

## Test structure

- `tests/defect-management.spec.js` — functional and accessibility scenarios
- `playwright.config.js` — browser, report, trace, screenshot, and web-server configuration
- `.github/workflows/playwright.yml` — cross-browser CI execution
- `test-results/` — test artifacts and JUnit XML
- `playwright-report/` — generated HTML report

## CI configuration

GitHub Actions runs on pushes, pull requests, and manual dispatch. Configure `TEST_BASE_URL` as a repository secret when testing a deployed environment. Jira credentials are managed separately and must not be added to Playwright configuration or test files.

## React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
