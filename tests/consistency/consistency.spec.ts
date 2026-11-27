import { test, expect } from '../../src/fixtures';
import { OpportunityPage } from '../../src/pages/opportunityPage';
import { LeadPage } from '../../src/pages/leadPage';

test.describe('UI vs API consistency', () => {
  test('[TC-CONS-001] record created by API shows the same values in the UI @smoke', async ({ page, crm, tag }) => {
    const opp = await crm.create_('Opportunity', { name: tag, stage: 'Negotiation', amount: 7777, closeDate: '2026-12-31' });
    const ui = new OpportunityPage(page);
    await ui.openDetail(opp.id);
    await ui.expectDetail('name', tag);
    await ui.expectDetail('stage', 'Negotiation');
    await ui.expectDetail('amount', '7,777');
    await ui.expectDetail('probability', '80');
  });

  test('[TC-CONS-002] edit made in the UI is returned by the API @regression', async ({ page, crm, tag }) => {
    const lead = await crm.create_('Lead', { lastName: tag, status: 'New' });
    const ui = new LeadPage(page);
    await ui.openEdit(lead.id);
    await ui.fill('title', 'QA Lead Title');
    await ui.select('status', 'In Process');
    await ui.save();
    await ui.expectDetail('status', 'In Process');
    expect(await crm.get('Lead', lead.id)).toMatchObject({ title: 'QA Lead Title', status: 'In Process' });
  });

  test('[TC-CONS-003] stage changed through the API appears in the UI after reload @regression', async ({ page, crm, tag }) => {
    const opp = await crm.create_('Opportunity', { name: tag, stage: 'Prospecting', amount: 100, closeDate: '2026-12-31' });
    const ui = new OpportunityPage(page);
    await ui.openDetail(opp.id);
    await ui.expectDetail('stage', 'Prospecting');
    await crm.update('Opportunity', opp.id, { stage: 'Closed Lost' });
    await page.reload();
    await ui.expectDetail('stage', 'Closed Lost');
    await ui.expectDetail('probability', '0');
  });

  test('[TC-CONS-004] opportunity created in the UI is stored in the API with the typed amount @regression', async ({ page, crm, tag }) => {
    const ui = new OpportunityPage(page);
    const id = await ui.createOpportunity({ name: tag, amount: '4321', closeDate: '2026-12-31' });
    crm.track('Opportunity', id);
    expect(await crm.get('Opportunity', id)).toMatchObject({ name: tag, amount: 4321, stage: 'Prospecting' });
  });
});
