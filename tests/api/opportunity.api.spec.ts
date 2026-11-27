import { test, expect } from '../../src/fixtures';

const STAGE_PROBABILITY: Array<[string, number]> = [
  ['Prospecting', 10], ['Qualification', 20], ['Proposal', 50], ['Negotiation', 80], ['Closed Won', 100], ['Closed Lost', 0],
];

test.describe('Opportunity API', () => {
  for (const [stage, probability] of STAGE_PROBABILITY) {
    test(`[TC-OPP-010] stage "${stage}" defaults probability to ${probability}% @regression`, async ({ crm, tag }) => {
      const opp = await crm.create_('Opportunity', { name: `${tag} ${stage}`, stage, amount: 1000, closeDate: '2026-12-31' });
      expect((await crm.get('Opportunity', opp.id)).probability).toBe(probability);
    });
  }

  test('[TC-OPP-011] amount is stored exactly and survives a stage change @smoke', async ({ crm, tag }) => {
    const opp = await crm.create_('Opportunity', { name: tag, stage: 'Prospecting', amount: 12345.67, amountCurrency: 'USD', closeDate: '2026-12-31' });
    await crm.update('Opportunity', opp.id, { stage: 'Negotiation' });
    expect(await crm.get('Opportunity', opp.id)).toMatchObject({ amount: 12345.67, amountCurrency: 'USD', stage: 'Negotiation' });
  });

  test('[TC-OPP-012] mandatory fields: name, amount and close date are required @regression', async ({ crm, tag }) => {
    const base = { name: tag, stage: 'Prospecting', amount: 10, closeDate: '2026-12-31' };
    for (const missing of ['name', 'amount', 'closeDate']) {
      const body: Record<string, unknown> = { ...base };
      delete body[missing];
      const res = await crm.call('POST', 'Opportunity', body);
      expect(res.status(), `missing ${missing}`).toBe(400);
      expect(res.headers()['x-status-reason']).toContain(`field: ${missing}, type: required`);
    }
  });

  test('[TC-OPP-013] non-numeric amount is rejected @regression', async ({ crm, tag }) => {
    const res = await crm.call('POST', 'Opportunity', { name: tag, stage: 'Prospecting', amount: 'abc', closeDate: '2026-12-31' });
    expect(res.status()).toBe(400);
    expect(res.headers()['x-status-reason']).toContain('field: amount, type: valid');
  });

  test('[TC-OPP-014] invalid stage is rejected @regression', async ({ crm, tag }) => {
    const res = await crm.call('POST', 'Opportunity', { name: tag, stage: 'Maybe', amount: 10, closeDate: '2026-12-31' });
    expect(res.status()).toBe(400);
  });
});
