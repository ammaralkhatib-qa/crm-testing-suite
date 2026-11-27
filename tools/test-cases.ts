export interface TestCase {
  id: string; category: string; req: string; scenario: string; pre: string; steps: string; data: string; expected: string; priority: 'High' | 'Medium' | 'Low';
  /** true when an automated Playwright test with this ID exists; otherwise the reason it is manual-only. */
  auto: true | string;
}

const D = 'Prefix QA-AUTO-<timestamp> on every record';
const ADMIN = 'Logged in as the demo admin';
const t = (id: string, category: string, req: string, scenario: string, pre: string, steps: string, data: string, expected: string, priority: TestCase['priority'], auto: TestCase['auto'] = true): TestCase =>
  ({ id, category, req, scenario, pre, steps, data, expected, priority, auto });

export const requirements: Record<string, string> = {
  'REQ-LEAD-01': 'A lead can be captured with a name and defaults to status New; a name is mandatory',
  'REQ-LEAD-02': 'Lead status is restricted to the configured list',
  'REQ-CONV-01': 'Converting a lead creates linked account, contact and opportunity and marks the lead Converted',
  'REQ-OPP-01': 'Opportunity stage drives the default win probability',
  'REQ-OPP-02': 'Opportunity name, amount and close date are mandatory; amount must be numeric',
  'REQ-CASE-01': 'Cases get an auto number, default status New and follow the status flow',
  'REQ-DUP-01': 'Creating a record with an existing e-mail triggers duplicate detection',
  'REQ-SRCH-01': 'Users can find records by text search and attribute filters, sorted',
  'REQ-IMP-01': 'CSV import maps columns and creates records; export returns only selected records',
  'REQ-AUD-01': 'Record creation and field changes are written to the history',
  'REQ-ACL-01': 'Access requires valid credentials; roles restrict what users see and do',
  'REQ-DATA-01': 'UI and API show and store the same data (single source of truth)',
};

export const testCases: TestCase[] = [
  // Lead capture
  t('TC-LEAD-001', 'Lead capture', 'REQ-LEAD-01', 'Create a lead through the UI form', ADMIN, '1. Open Leads > Create. 2. Enter first name, last name and e-mail. 3. Save.', `${D}; Ada / QA-AUTO-x / qa-auto-x@example.com`, 'Lead detail opens, name shown, status New', 'High'),
  t('TC-LEAD-002', 'Mandatory fields', 'REQ-LEAD-01', 'Save the empty lead form', ADMIN, '1. Open Leads > Create. 2. Click Save without typing.', 'None', '"Name is required" is shown and the form stays open', 'High'),
  t('TC-LEAD-010', 'Lead capture', 'REQ-LEAD-01', 'Lead CRUD through the API', 'API credentials of the demo admin', '1. POST Lead. 2. GET it. 3. PUT status. 4. DELETE. 5. GET again.', D, 'Values read back as written; deleted lead is no longer listed', 'High'),
  t('TC-LEAD-011', 'Mandatory fields', 'REQ-LEAD-01', 'API rejects a lead with no name', 'API credentials', '1. POST Lead with an empty body.', '{}', '400, reason "field: name, type: required"', 'Medium'),
  t('TC-LEAD-012', 'Validation', 'REQ-LEAD-02', 'API rejects a status outside the list', 'API credentials', '1. POST Lead with status Bogus.', 'status=Bogus', '400, reason "field: status, type: valid"', 'Medium'),
  t('TC-LEAD-013', 'Lead conversion', 'REQ-CONV-01', 'Convert a lead through the API', 'A lead exists', '1. POST Lead/action/convert with Account, Contact and Opportunity payloads. 2. GET the lead, opportunity and contact.', 'amount 1500, close 2026-12-31', 'Lead Converted; opportunity amount 1500; contact linked to the new account', 'High'),
  t('TC-LEAD-020', 'Lead capture', 'REQ-LEAD-01', 'Lead with very long and special-character names', ADMIN, '1. Create a lead whose last name has 255+ characters, quotes, <script> and emoji. 2. Save and reopen.', 'Long and special strings', 'Saved safely, text shown escaped, no script executed; over-length input is rejected or trimmed with a message', 'Medium', 'Negative/boundary case left manual: output escaping needs visual review'),
  t('TC-LEAD-021', 'Lead capture', 'REQ-LEAD-01', 'Lead source and campaign are kept after conversion', 'Lead with source Web Site', '1. Convert the lead. 2. Open the created opportunity.', 'source=Web Site', 'Opportunity lead source equals the lead source', 'Low', 'Not automated: low risk, covered by exploratory session'),
  // Conversion
  t('TC-CONV-001', 'Lead conversion', 'REQ-CONV-01', 'Convert a lead through the UI wizard', 'A lead exists (created by API)', '1. Open the lead, click Convert. 2. Tick Account, Contact, Opportunity. 3. Enter amount and close date. 4. Convert.', 'amount 2500', 'Lead status Converted; the three records exist and the opportunity amount is 2500', 'High'),
  t('TC-CONV-002', 'Lead conversion', 'REQ-CONV-01', 'A converted lead cannot be converted twice', 'A converted lead', '1. Open the converted lead. 2. Look for the Convert action.', 'Converted lead', 'Convert action is not offered; API convert on the same id does not create a second set of records', 'High', 'Not automated yet: needs a second API convert and count of created records'),
  t('TC-CONV-003', 'Lead conversion', 'REQ-CONV-01', 'Convert into an existing account', 'Lead and an account with the same name', '1. Convert; at Account, pick the existing account.', 'Existing account', 'No duplicate account; the contact links to the existing account', 'Medium', 'Not automated yet'),
  // Opportunities
  t('TC-OPP-001', 'Opportunity', 'REQ-OPP-01', 'Create an opportunity in the UI and close it won', ADMIN, '1. Create with stage Proposal. 2. Edit, set stage Closed Won. 3. Save.', 'amount 5000', 'Probability shows 50 then 100', 'High'),
  t('TC-OPP-002', 'Mandatory fields', 'REQ-OPP-02', 'Empty opportunity form shows all mandatory messages', ADMIN, '1. Open Opportunities > Create. 2. Save empty.', 'None', 'Name, Amount and Close Date are flagged required', 'High'),
  t('TC-OPP-010', 'Opportunity', 'REQ-OPP-01', 'Stage to probability mapping (6 stages)', 'API credentials', '1. POST an opportunity for each stage. 2. GET it.', 'Prospecting 10, Qualification 20, Proposal 50, Negotiation 80, Closed Won 100, Closed Lost 0', 'Probability equals the table value for each stage', 'High'),
  t('TC-OPP-011', 'Opportunity', 'REQ-OPP-02', 'Amount is stored exactly and survives a stage change', 'API credentials', '1. POST amount 12345.67 USD. 2. PUT stage Negotiation. 3. GET.', '12345.67 USD', 'Amount and currency unchanged', 'High'),
  t('TC-OPP-012', 'Mandatory fields', 'REQ-OPP-02', 'API rejects missing name, amount or close date', 'API credentials', '1. POST with one mandatory field removed at a time.', 'name / amount / closeDate removed', '400 with "type: required" for the missing field', 'High'),
  t('TC-OPP-013', 'Validation', 'REQ-OPP-02', 'Non-numeric amount is rejected', 'API credentials', '1. POST amount "abc".', 'amount=abc', '400, "field: amount, type: valid"', 'Medium'),
  t('TC-OPP-014', 'Validation', 'REQ-OPP-01', 'Invalid stage is rejected', 'API credentials', '1. POST stage Maybe.', 'stage=Maybe', '400', 'Medium'),
  t('TC-OPP-020', 'Opportunity', 'REQ-OPP-02', 'Negative and zero amounts', ADMIN, '1. Create opportunities with amount 0 and -100.', '0, -100', 'Behaviour is documented; negative amounts are rejected or flagged (business decision needed)', 'Medium', 'Needs a business rule from the product owner before it can be automated'),
  // Cases
  t('TC-CASE-001', 'Case / ticket', 'REQ-CASE-01', 'Case status flow in the UI', ADMIN, '1. Create a case. 2. Edit status to Assigned, Pending, Closed in turn.', 'Name only', 'Each status is saved and shown', 'High'),
  t('TC-CASE-010', 'Case / ticket', 'REQ-CASE-01', 'New case defaults', 'API credentials', '1. POST a case with a name only.', 'name', 'status New, priority Normal', 'Medium'),
  t('TC-CASE-011', 'Case / ticket', 'REQ-CASE-01', 'Status flow and history through the API', 'A case exists', '1. PUT status Assigned, Pending, Closed. 2. GET the case stream.', 'statuses', 'Each status stored; stream holds at least 3 update entries', 'High'),
  t('TC-CASE-012', 'Case / ticket', 'REQ-CASE-01', 'Case numbers increase and are unique', 'API credentials', '1. POST two cases. 2. Compare numbers.', 'two cases', 'Second number is greater than the first', 'Medium'),
  t('TC-CASE-013', 'Validation', 'REQ-CASE-01', 'Case without a name or with an unknown status is rejected', 'API credentials', '1. POST {} 2. POST status Bogus.', '{} / Bogus', 'Both return 400', 'Medium'),
  t('TC-CASE-020', 'Case / ticket', 'REQ-CASE-01', 'Reopen a closed case', 'A closed case', '1. Change status from Closed back to New.', 'Closed case', 'Allowed or blocked as the business flow defines; history records the change', 'Medium', 'Business rule not published for the demo'),
  // Duplicates
  t('TC-DUP-001', 'Duplicate detection', 'REQ-DUP-01', 'UI warns about a duplicate e-mail', 'Contact with a known e-mail exists', '1. Create a contact with the same e-mail. 2. Save. 3. Read the dialog, cancel.', 'same e-mail', 'Dialog "might already exist" lists the existing contact; cancelling creates nothing', 'High'),
  t('TC-DUP-010', 'Duplicate detection', 'REQ-DUP-01', 'API returns 409 for a duplicate and allows a forced create', 'Contact with a known e-mail exists', '1. POST the same e-mail. 2. Repeat with X-Skip-Duplicate-Check: true.', 'same e-mail', '409 reason "duplicate" with the matching record; the forced request returns 200', 'High'),
  t('TC-DUP-020', 'Duplicate detection', 'REQ-DUP-01', 'E-mail match is case-insensitive', 'Contact exists with lower-case e-mail', '1. Create a contact with the same e-mail in upper case.', 'QA@EXAMPLE.COM', 'Detected as duplicate', 'Medium', 'Not automated yet'),
  // Search
  t('TC-SRCH-001', 'Search & filters', 'REQ-SRCH-01', 'List search finds only the matching contact', 'Two contacts with similar names', '1. Open Contacts. 2. Type the full name of one. 3. Enter.', 'two names', 'One row is shown', 'High'),
  t('TC-SRCH-010', 'Search & filters', 'REQ-SRCH-01', 'Text filter, attribute filter and sorting through the API', 'Three contacts', '1. textFilter with the prefix, ordered asc. 2. startsWith filter. 3. contains filter.', 'a, b, other-<prefix>', 'Text filter returns the two prefixed records in order; contains returns three', 'Medium'),
  t('TC-SRCH-020', 'Search & filters', 'REQ-SRCH-01', 'Global search finds a record in any module', ADMIN, '1. Type a record name in the top search box.', 'unique name', 'Record listed under its module', 'Medium', 'Not automated yet'),
  // Import / export
  t('TC-IMP-001', 'Import / export', 'REQ-IMP-01', 'Import a 3-row contact CSV', 'CSV with header and 3 rows, one invalid e-mail', '1. Administration > Import. 2. Upload, map columns, run. 3. Open the result.', 'QA-AUTO prefixed CSV', 'Two valid rows created, bad row reported as an error, a revert is possible', 'High', 'Designed, not executable: import is a multi-step admin wizard that writes many records to a shared demo'),
  t('TC-IMP-002', 'Import / export', 'REQ-IMP-01', 'Re-import the same file with duplicate check on', 'Previous import done', '1. Import again with "skip duplicates".', 'Same CSV', 'No duplicate records are created', 'High', 'Designed, not executable: see TC-IMP-001'),
  t('TC-EXP-010', 'Import / export', 'REQ-IMP-01', 'CSV export contains only the selected record', 'Two contacts', '1. POST Export with one id. 2. Download the attachment.', 'one id', 'Header plus one data row; the other contact is absent', 'High'),
  // Audit
  t('TC-AUD-010', 'Audit / history', 'REQ-AUD-01', 'Create and update are in the record history', 'A lead exists', '1. PUT a status change. 2. GET the stream.', 'status change', 'Stream holds a Create and an Update note', 'Medium'),
  t('TC-AUD-020', 'Audit / history', 'REQ-AUD-01', 'History shows who changed what and when', ADMIN, '1. Edit a lead field. 2. Open the history panel.', 'any field', 'Entry shows user, time, old and new value', 'Medium', 'Needs a second user to prove "who"; only one active user exists on the demo'),
  // Access
  t('TC-ACL-010', 'Roles & permissions', 'REQ-ACL-01', 'API rejects missing and wrong credentials', 'None', '1. GET Lead with no header. 2. GET with a wrong password.', 'wrong password', 'Both 401', 'High'),
  t('TC-ACL-011', 'Roles & permissions', 'REQ-ACL-01', 'Sales Manager role is team-scoped (read-only check)', 'API credentials', '1. GET Role. 2. Inspect assignmentPermission.', 'role list', 'Sales Manager has assignmentPermission team', 'Medium'),
  t('TC-ACL-020', 'Roles & permissions', 'REQ-ACL-01', 'Rep sees only own and team records', 'A rep user and a record owned by someone else', '1. Log in as the rep. 2. Open the other user\'s lead by URL.', 'Rep user', 'Access denied (403) and the record is absent from lists', 'High', 'Designed, not executable: the demo exposes one active admin user and changing users or roles would alter shared data'),
  t('TC-ACL-021', 'Roles & permissions', 'REQ-ACL-01', 'Manager can reassign, rep cannot', 'Rep and manager users', '1. Try to change Assigned User as each role.', 'Two users', 'Allowed for manager, blocked for rep', 'High', 'Designed, not executable: see TC-ACL-020'),
  t('TC-ACL-022', 'Roles & permissions', 'REQ-ACL-01', 'Export permission is enforced', 'User with export = no', '1. Open a list. 2. Look for Export.', 'No-export role', 'Export absent; API Export returns 403', 'Medium', 'Designed, not executable: see TC-ACL-020'),
  // Consistency
  t('TC-CONS-001', 'UI vs API consistency', 'REQ-DATA-01', 'API-created opportunity shows the same values in the UI', 'API credentials', '1. POST an opportunity. 2. Open it in the UI.', 'amount 7777, stage Negotiation', 'Name, stage, amount 7,777 and probability 80 match', 'High'),
  t('TC-CONS-002', 'UI vs API consistency', 'REQ-DATA-01', 'UI edit is returned by the API', 'A lead created by API', '1. Edit title and status in the UI. 2. GET the lead.', 'title + status', 'API returns the edited values', 'High'),
  t('TC-CONS-003', 'UI vs API consistency', 'REQ-DATA-01', 'API stage change appears in the UI after reload', 'An opportunity open in the UI', '1. PUT stage Closed Lost. 2. Reload.', 'Closed Lost', 'UI shows Closed Lost and probability 0', 'Medium'),
  t('TC-CONS-004', 'UI vs API consistency', 'REQ-DATA-01', 'UI-created opportunity is stored with the typed amount', ADMIN, '1. Create an opportunity in the UI with amount 4321. 2. GET it.', 'amount 4321', 'API amount 4321, stage Prospecting', 'High'),
];
