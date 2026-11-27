import { test, expect } from '../../src/fixtures';

test.describe('Lead API', () => {
  test('[TC-LEAD-010] create, read, update and delete a lead @smoke', async ({ crm, tag }) => {
    const lead = await crm.create_('Lead', { firstName: 'Ada', lastName: tag, status: 'New', emailAddress: `${tag.toLowerCase()}@example.com` });
    const read = await crm.get('Lead', lead.id);
    expect(read).toMatchObject({ lastName: tag, status: 'New', emailAddress: `${tag.toLowerCase()}@example.com` });

    await crm.update('Lead', lead.id, { status: 'In Process' });
    expect((await crm.get('Lead', lead.id)).status).toBe('In Process');

    expect((await crm.call('DELETE', `Lead/${lead.id}`)).status()).toBe(200);
    // EspoCRM soft-deletes: the record is either gone (404) or flagged deleted, and never listed again.
    const after = await crm.call('GET', `Lead/${lead.id}`);
    if (after.status() === 200) expect((await after.json()).deleted).toBe(true);
    const listed = await crm.list('Lead', `where[0][type]=equals&where[0][attribute]=id&where[0][value]=${lead.id}`);
    expect(listed.total).toBe(0);
  });

  test('[TC-LEAD-011] lead without any name is rejected (400, name required) @regression', async ({ crm }) => {
    const res = await crm.call('POST', 'Lead', {});
    expect(res.status()).toBe(400);
    expect(res.headers()['x-status-reason']).toContain('field: name, type: required');
  });

  test('[TC-LEAD-012] lead with a status outside the list is rejected @regression', async ({ crm, tag }) => {
    const res = await crm.call('POST', 'Lead', { lastName: tag, status: 'Bogus' });
    expect(res.status()).toBe(400);
    expect(res.headers()['x-status-reason']).toContain('field: status, type: valid');
  });

  test('[TC-LEAD-013] converting a lead creates linked account, contact and opportunity @smoke', async ({ crm, tag }) => {
    const lead = await crm.create_('Lead', { firstName: 'Ada', lastName: tag, emailAddress: `${tag.toLowerCase()}@example.com` });
    const res = await crm.call('POST', 'Lead/action/convert', {
      id: lead.id,
      records: {
        Account: { name: `${tag} Co` },
        Contact: { firstName: 'Ada', lastName: tag },
        Opportunity: { name: `${tag} Deal`, stage: 'Prospecting', amount: 1500, closeDate: '2026-12-31' },
      },
    });
    expect(res.status()).toBe(200);

    const converted = await crm.get('Lead', lead.id);
    expect(converted.status).toBe('Converted');
    expect(converted.createdAccountId && converted.createdContactId && converted.createdOpportunityId).toBeTruthy();
    crm.track('Opportunity', converted.createdOpportunityId);
    crm.track('Contact', converted.createdContactId);
    crm.track('Account', converted.createdAccountId);

    const opp = await crm.get('Opportunity', converted.createdOpportunityId);
    expect(opp).toMatchObject({ amount: 1500, accountId: converted.createdAccountId });
    const contact = await crm.get('Contact', converted.createdContactId);
    expect(contact.accountId).toBe(converted.createdAccountId);
  });
});

