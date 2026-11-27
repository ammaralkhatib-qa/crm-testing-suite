# CRM test strategy

## Why CRM testing is different

A CRM is not one feature, it is a web of linked records that many roles change at the same time. Most serious CRM defects are not on a single screen. They appear between screens, modules or channels.

| Difficulty | What goes wrong | How this suite addresses it |
|---|---|---|
| Data integrity across modules | Lead conversion creates an account, contact and opportunity. A missing link or a half-created set leaves orphans. | TC-LEAD-013 and TC-CONV-001 check all three records and the links between them. |
| Several entry points | The same record is created from the UI, the API, an import or an integration. Rules enforced only in the browser are bypassed by the others. | Mandatory-field and validation cases run on both UI and API (TC-OPP-002 vs TC-OPP-012). |
| Roles and permissions | A rep sees a manager's pipeline, or a manager cannot reassign. Hard to test because it needs several users. | TC-ACL-0xx cases are designed; only credential checks and read-only role checks are executable on the shared demo. |
| Workflows and status flows | Stage and status changes drive probability, reporting and follow-up tasks. | Stage-to-probability table (TC-OPP-010), case status flow (TC-CASE-011). |
| Duplicates | Duplicate contacts split history and ruin reports. | TC-DUP-001 (UI dialog), TC-DUP-010 (API 409 and forced create). |
| Imports and exports | Mapping errors, bad rows, repeated imports. | Export is automated (TC-EXP-010); import is designed (TC-IMP-001/002). |
| Audit and history | "Who changed the amount?" must always have an answer. | TC-AUD-010 checks the history notes. |
| Integrations | Billing, ERP and telephony read CRM data through APIs. | The API layer is tested for the same entities, and UI-vs-API consistency tests prove one source of truth. |

## Approach

1. Risk first. Every requirement gets a risk rating (see `risk-matrix.md`); high-risk areas get both UI and API coverage.
2. The API is the fastest place to prove business rules (validation, status values, probabilities). The UI is used for flows a user really performs (create, convert, search, duplicate dialog).
3. Consistency tests cross the layers: create by API and read in the UI, edit in the UI and read by API. This is the cheapest way to catch integration drift.
4. Test design techniques: equivalence classes (valid and invalid status/stage), boundary values (empty and over-long names, zero and negative amounts), decision tables (stage to probability), state transition (case status flow), error guessing (duplicates by case, special characters).
5. Manual cases and automated tests share one ID (`TC-AREA-nnn`), so the Excel sheet, traceability matrix and the Playwright titles line up.

## Test levels and tools

| Level | Tool | Folder |
|---|---|---|
| API | Playwright `request` with a typed client | `tests/api` |
| UI end to end | Playwright, page objects | `tests/ui` |
| Cross-layer consistency | Playwright (API + UI in one test) | `tests/consistency` |
| Manual / SIT design | Excel + CSV (`docs/test-cases.xlsx`) | `docs/` |

Tags: `@smoke` (fast critical path) and `@regression` (the rest).

## Test data and safety

The target is a shared public demo. Every record created by a test carries a `QA-AUTO-<timestamp>-<n>` prefix, is tracked by the API fixture and deleted after the test. The client refuses to delete a record whose name does not contain the prefix. `npm run sweep` removes leftovers of crashed runs (prefix only, older than an hour). No global setting, user or role is changed.

## Entry and exit criteria

- Entry: demo reachable, login works (smoke call to `Lead?maxSize=1`).
- Exit: all `@smoke` pass; every failure is explained as a defect, an environment issue or a test issue; no leftover `QA-AUTO-` records after a run.

## Known limits

- One active admin user on the demo, so role-based access is designed but not executed.
- Import is a multi-step admin wizard that would write many rows to a shared system, so it is designed only.
- The demo is rebuilt by its owners from time to time and can answer 502 for several minutes; the client retries gateway errors and the config retries a failed test once.
