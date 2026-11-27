# Risk matrix

Likelihood (L) and impact (I) are rated 1 (low) to 3 (high). Score = L x I.

| ID | Risk | L | I | Score | Mitigation / covering tests |
|---|---|---|---|---|---|
| R1 | Lead conversion leaves orphaned or unlinked records | 2 | 3 | 6 | TC-LEAD-013, TC-CONV-001/002/003 |
| R2 | Validation enforced in the UI only, bypassed through API or import | 2 | 3 | 6 | TC-OPP-002 vs TC-OPP-012, TC-LEAD-011 |
| R3 | Wrong opportunity amount or probability reaches the forecast | 2 | 3 | 6 | TC-OPP-010/011, TC-CONS-001/004 |
| R4 | A role sees or edits data it should not | 2 | 3 | 6 | TC-ACL-010/011 executed; TC-ACL-020/021/022 designed |
| R5 | Duplicate contacts split customer history | 3 | 2 | 6 | TC-DUP-001/010/020 |
| R6 | UI and API disagree (integration drift) | 2 | 3 | 6 | TC-CONS-001 to 004 |
| R7 | Case status flow is skipped or not recorded | 2 | 2 | 4 | TC-CASE-001/010/011/020 |
| R8 | Import creates bad or duplicate rows | 2 | 3 | 6 | TC-IMP-001/002 (designed) |
| R9 | History missing, so changes cannot be traced | 1 | 3 | 3 | TC-AUD-010/020 |
| R10 | Search misses records or returns wrong ones | 2 | 2 | 4 | TC-SRCH-001/010/020 |
| R11 | Special characters or long text break screens or store unsafe content | 2 | 2 | 4 | TC-LEAD-020 (designed) |
| R12 | Shared demo down or reset during a run (test risk) | 3 | 1 | 3 | Gateway retry, test retry, sweep |
