import { test, expect } from '../../src/fixtures';
import { LeadPage } from '../../src/pages/leadPage';
import { OpportunityPage } from '../../src/pages/opportunityPage';
import { CasePage } from '../../src/pages/casePage';
import { ContactPage } from '../../src/pages/contactPage';

test.describe('Lead conversion (UI)', () => {
  test('[TC-CONV-001] converting a lead creates account, contact and opportunity @smoke', async ({ page, crm, tag }) => {
    const lead = await crm.create_('Lead', { firstName: 'Ada', lastName: tag, accountName: `${tag} Co`, emailAddress: `${tag.toLowerCase()}@example.com` });
    const leads = new LeadPage(page);
    await leads.convert(lead.id, { account: true, contact: true, opportunity: { name: `${tag} Deal`, amount: '2500', closeDate: '2026-12-31' } });

    const converted = await crm.get('Lead', lead.id);
    for (const [entity, key] of [['Opportunity', 'createdOpportunityId'], ['Contact', 'createdContactId'], ['Account', 'createdAccountId']] as const) {
      expect(converted[key], `${entity} created`).toBeTruthy();
      crm.track(entity, converted[key]);
    }
    expect(await crm.get('Opportunity', converted.createdOpportunityId)).toMatchObject({ name: `${tag} Deal`, amount: 2500 });
  });
});

test.describe('Opportunity (UI)', () => {
  test('[TC-OPP-001] create an opportunity and move it to Closed Won @smoke', async ({ page, crm, tag }) => {
    const opps = new OpportunityPage(page);
    const id = await opps.createOpportunity({ name: tag, amount: '5000', closeDate: '2026-12-31', stage: 'Proposal' });
    crm.track('Opportunity', id);
    await opps.expectDetail('stage', 'Proposal');
    await opps.expectDetail('probability', '50');

    await opps.openEdit(id);
    await opps.select('stage', 'Closed Won');
    await opps.save();
    await opps.expectDetail('stage', 'Closed Won');
    await opps.expectDetail('probability', '100');
  });

  test('[TC-OPP-002] mandatory fields are enforced on the form @regression', async ({ page }) => {
    const opps = new OpportunityPage(page);
    await opps.openCreate();
    await opps.save();
    for (const msg of ['Name is required', 'Amount is required', 'Close Date is required']) {
      await expect(opps.errors().filter({ hasText: msg })).toBeVisible();
    }
  });
});

test.describe('Case (UI)', () => {
  test('[TC-CASE-001] case status flow New > Assigned > Pending > Closed @regression', async ({ page, crm, tag }) => {
    const cases = new CasePage(page);
    const id = await cases.createCase({ name: tag });
    crm.track('Case', id);
    await cases.expectDetail('status', 'New');
    for (const status of ['Assigned', 'Pending', 'Closed']) {
      await cases.changeStatus(id, status);
      await cases.expectDetail('status', status);
    }
  });
});

test.describe('Search and duplicates (UI)', () => {
  test('[TC-SRCH-001] list search finds only the matching record @smoke', async ({ page, crm, tag }) => {
    await crm.create_('Contact', { lastName: `${tag}-alpha` });
    await crm.create_('Contact', { lastName: `${tag}-beta` });
    const contacts = new ContactPage(page);
    await contacts.openList();
    await contacts.search(`${tag}-alpha`);
    await expect(contacts.rows()).toHaveCount(1);
    await expect(contacts.rows().first()).toContainText(`${tag}-alpha`);
  });

  test('[TC-DUP-001] saving a contact with an existing e-mail triggers duplicate detection @regression', async ({ page, crm, tag }) => {
    const email = `${tag.toLowerCase()}@example.com`;
    await crm.create_('Contact', { lastName: tag, emailAddress: email });
    const contacts = new ContactPage(page);
    await contacts.createContact({ lastName: tag, email });
    await expect(page.locator('.modal-dialog')).toContainText(/might already exist/i);
    await expect(page.locator('.modal-dialog')).toContainText(tag);
    await page.locator('.modal-dialog button:has-text("Cancel")').click();
    const found = await crm.list('Contact', `select=lastName&where[0][type]=equals&where[0][attribute]=lastName&where[0][value]=${tag}`);
    expect(found.list).toHaveLength(1); // cancelling the dialog created nothing
  });
});



