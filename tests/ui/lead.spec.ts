import { test, expect } from '../../src/fixtures';
import { LeadPage } from '../../src/pages/leadPage';

test.describe('Lead capture (UI)', () => {
  test('[TC-LEAD-001] create a lead through the form @smoke', async ({ page, crm, tag }) => {
    const leads = new LeadPage(page);
    const id = await leads.createLead({ firstName: 'Ada', lastName: tag, email: `${tag.toLowerCase()}@example.com` });
    crm.track('Lead', id);
    await leads.expectDetail('name', tag);
    await leads.expectDetail('status', 'New');
  });

  test('[TC-LEAD-002] empty lead form is rejected with a required-name message @regression', async ({ page }) => {
    const leads = new LeadPage(page);
    await leads.openCreate();
    await leads.save();
    await expect(leads.errors()).toContainText('Name is required');
    await expect(page).toHaveURL(/#Lead\/create/);
  });
});
