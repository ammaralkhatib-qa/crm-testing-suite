# Observations and defect reports

No product defect was confirmed during this work. The items below are real observations from the runs, classified honestly so that by-design behaviour is not reported as a bug.

| # | Observation | Evidence | Class |
|---|---|---|---|
| 1 | After `DELETE`, a `GET` of the same record can still answer 200 with `deleted: true` instead of 404. The record is not listed any more. | `tests/api/lead.api.spec.ts` (TC-LEAD-010) accepts both forms and asserts the record is absent from list results | By design (soft delete). Documented in the test. Worth knowing for any integration that checks "exists" by id. |
| 2 | The list endpoint returns `total: -2` when a `startsWith` filter is combined with `select`. The `list` array is correct. | Found while writing TC-SRCH-010; the test asserts on the list length instead of `total` | Likely by design (count skipped for speed). An integration that reads `total` for paging should not rely on it. Not filed as a defect. |
| 3 | The quick text filter matches word prefixes only: `other-<prefix>` is not found by searching `<prefix>`. | TC-SRCH-010 | By design. Users searching for the middle of a name get no result, which is a usability note for the test team. |
| 4 | Dates must be typed as `MM/DD/YYYY` and amounts must be typed key by key; setting the field value directly is silently ignored and the form then reports "required". | Page object `fillDate` and `fillAmount` | Automation note, not a defect. |
| 5 | The public demo answered `502 Bad Gateway` for roughly ten minutes during the build of this suite. | Observed with plain `curl` and the API client | Environment. Handled by retrying gateway errors. |
| 6 | The `Case` create form does not show a Priority field, while the API accepts and defaults `priority` to `Normal`. | Page object for cases only sets status; API test TC-CASE-010 | Layout choice of the demo, not a defect. |

If a later run finds a real defect, add a report here with: title, steps, expected, actual, severity, evidence (screenshot or trace from the Playwright report) and the test ID that exposes it.
