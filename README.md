# CRM Testing Suite

[![CRM tests](https://github.com/ammaralkhatib-qa/crm-testing-suite/actions/workflows/crm-tests.yml/badge.svg)](https://github.com/ammaralkhatib-qa/crm-testing-suite/actions/workflows/crm-tests.yml)

**CRM testing, end to end:** manual SIT artefacts (strategy, plan, risk and traceability matrices, 45 test cases) plus a Playwright + TypeScript suite that tests the lead-to-opportunity lifecycle through the **UI**, the **REST API** and the **consistency between the two**. The target is the public EspoCRM demo, so anyone can run it.

## What this shows

- CRM test thinking: data integrity across linked records, validation on every entry point, status flows, duplicates, history, export, role-based access.
- Test design techniques applied on purpose: equivalence classes, boundary values, decision table (stage to probability), state transition (case status), error guessing.
- Automation engineering: page objects, typed API client, fixtures that create unique data and clean it up, `@smoke` / `@regression` tags, retries only where the environment justifies them, CI with a nightly run and an HTML report.
- Honest reporting: what ran, what passed, what is designed but not executable on a shared demo, and what was only an observation.

## Coverage

| Area | Manual cases | Automated | Layer |
|---|---|---|---|
| Lead capture, mandatory fields, validation | 8 | 6 (incl. API convert) | UI + API |
| Lead conversion UI wizard (account, contact, opportunity) | 3 | 1 | UI |
| Opportunity stages, amounts, validation | 8 | 7 (stage table = 6 tests) | UI + API |
| Cases / tickets, status flow | 6 | 5 | UI + API |
| Duplicate detection | 3 | 2 | UI + API |
| Search and filters | 3 | 2 | UI + API |
| CSV export / import | 3 | 1 (export) | API; import designed |
| Audit / history | 2 | 1 | API |
| Roles and permissions | 5 | 2 (credentials, read-only role check) | API; rep/manager designed |
| UI vs API consistency | 4 | 4 | UI + API |

`docs/traceability-matrix.md` maps every requirement to its cases and last result.

## Real results

45 test cases are documented; 31 of them have an automated test (36 Playwright tests, because the stage-to-probability case runs once per stage). The other 14 are designed but not run, with the reason in the sheet (roles need extra users, import writes bulk data, a few are low-risk or need a business rule).

| Run | Date | Projects | Tests | Passed | Failed | Flaky | Duration |
|---|---|---|---|---|---|---|---|
| 1 | 27 Nov 2026, local Windows, Chromium | api + chromium + consistency | 36 | 36 | 0 | 0 | 3.1 min |
| 2 | 27 Nov 2026, local Windows, Chromium | api + chromium + consistency | 36 | 36 | 0 | 0 | 3.1 min |

The first full run during development had four UI failures. They were test-code problems found by running against the real app (date and amount fields only accept typed keys, the dropdown list needed a visibility filter, the duplicate dialog wording), not product defects. They are described in `docs/bugs/observations.md`; no product defect was confirmed.

Screenshots of the flows under test: `docs/screenshots/lead-convert.png` and `docs/screenshots/duplicate-detection.png`.

## Run it

```bash
npm ci
npx playwright install chromium
npm test                # api + chromium + consistency
npm run test:smoke      # @smoke only
npm run test:api        # API only, no browser
npm run report          # open the HTML report
npm run docs:build      # regenerate the Excel/CSV sheet and traceability matrix from the last run
npm run sweep -- --dry  # list leftover QA-AUTO records from crashed runs
```

On a corporate network with TLS inspection set `NODE_OPTIONS=--use-system-ca` first. `CRM_BASE_URL`, `CRM_USER` and `CRM_PASS` override the target; the defaults are the demo's published admin login (`admin` / `1`), nothing secret.

## Project structure

```
docs/                 test strategy, plan, risk matrix, traceability matrix, test-cases.xlsx/.csv, bugs/observations.md
src/api/crmClient.ts  typed REST client with gateway retry and prefix-guarded cleanup
src/pages/            page objects (record, lead, opportunity, contact, case)
src/fixtures.ts       unique tag per test + auto-cleaning API client
tests/api/            API tests (lead, opportunity, case, platform)
tests/ui/             UI end-to-end tests
tests/consistency/    create in one layer, verify in the other
tools/                test-case source + Excel builder, leftover sweeper
.github/workflows/    CI: push, pull request, nightly; uploads the HTML report
```

## Test case sheet

`docs/test-cases.xlsx` uses the layout `TC ID | Category | Requirement | Scenario | Pre-conditions | Steps | Test Data | Expected | Actual | Status | Priority`. The Status and Actual columns for automated cases are filled from the real Playwright run; cases that cannot be executed on a shared demo say why.

## Ethics note: testing a shared public demo

The EspoCRM demo belongs to its maintainers and is shared by many visitors. This suite keeps the load light (one worker, small data sets), names every record `QA-AUTO-<timestamp>-<n>`, deletes what it creates after each test, never edits settings, users, roles or other people's records, and refuses to delete anything without the prefix. Role-based tests that would need extra users are documented as designed, not executed. Please keep it that way if you fork it, and do not point a load test at it.

## Known limits

- One active admin user on the demo: rep and manager access cases are designed only.
- CSV import is designed only (multi-step admin wizard writing many rows to a shared system).
- The demo can answer `502` for minutes at a time; the client retries gateway errors and a failed test is retried once. A run during a long outage will fail.
- Only Chromium is run.

