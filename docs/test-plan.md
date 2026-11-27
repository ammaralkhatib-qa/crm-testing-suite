# Test plan

| Item | Detail |
|---|---|
| Application under test | EspoCRM public demo (`https://demo.us.espocrm.com`), CRM module: leads, contacts, accounts, opportunities, cases |
| Version tested | The version served on the day of the run (shown in the report footer of the app) |
| Objectives | Prove lead-to-opportunity lifecycle, validation, duplicates, search, export, history and UI/API consistency |
| In scope | Lead capture and conversion, opportunity stages and amounts, cases, duplicate detection, search, export, history, API authentication |
| Out of scope | Performance, e-mail sending, calendar, portal, administration changes, other users' data |
| Environments | Shared demo (production-like, reset by its owner); local Windows and GitHub Actions `ubuntu-24.04` |
| Browsers | Chromium (UI); API tests need no browser |
| Roles | Demo admin only (published credentials). Rep and manager scenarios are designed in the test cases |
| Data | Created per test with the `QA-AUTO-<timestamp>` prefix, deleted after the test |
| Schedule | On every push and nightly in CI; local runs before each change |
| Deliverables | `docs/test-cases.xlsx` / `.csv`, traceability matrix, risk matrix, Playwright suite, HTML report, observations |
| Defect handling | Reproduce, write a report with evidence, separate defects from by-design behaviour (see `bugs/observations.md`) |
| Risks to the plan | Demo downtime (502), demo reset, shared-data collisions, rate limits |
| Mitigation | Gateway retry, one test retry, one worker, unique prefix, cleanup |

## Roles and responsibilities

One test engineer (Ammar Alkhatib) designs, automates, runs and reports.

## Execution order

1. Smoke (`npm run test:smoke`): API reachability, login, create, convert, search.
2. Regression (`npm run test:regression`): validation, status flows, duplicates, export, history, consistency.
3. Report review, observations, update of the Excel sheet (`npm run docs:build`).
