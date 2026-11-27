import { test, expect } from '../../src/fixtures';

const FLOW = ['Assigned', 'Pending', 'Closed'];

test.describe('Case API', () => {
  test('[TC-CASE-010] new case defaults to status New and priority Normal @smoke', async ({ crm, tag }) => {
    const c = await crm.create_('Case', { name: tag });
    expect(c).toMatchObject({ status: 'New', priority: 'Normal' });
  });

  test('[TC-CASE-011] case moves New > Assigned > Pending > Closed and every change is audited @regression', async ({ crm, tag }) => {
    const c = await crm.create_('Case', { name: tag });
    for (const status of FLOW) {
      await crm.update('Case', c.id, { status });
      expect((await crm.get('Case', c.id)).status).toBe(status);
    }
    const stream = await (await crm.call('GET', `Case/${c.id}/stream?maxSize=20`)).json();
    const updates = stream.list.filter((n: any) => n.type === 'Update' || n.type === 'Status');
    expect(updates.length).toBeGreaterThanOrEqual(FLOW.length);
  });

  test('[TC-CASE-012] case numbers are unique and increase @regression', async ({ crm, tag }) => {
    const a = await crm.create_('Case', { name: `${tag} A` });
    const b = await crm.create_('Case', { name: `${tag} B` });
    const [na, nb] = [(await crm.get('Case', a.id)).number, (await crm.get('Case', b.id)).number];
    expect(nb).toBeGreaterThan(na);
  });

  test('[TC-CASE-013] case without a name or with an unknown status is rejected @regression', async ({ crm, tag }) => {
    expect((await crm.call('POST', 'Case', {})).status()).toBe(400);
    expect((await crm.call('POST', 'Case', { name: tag, status: 'Bogus' })).status()).toBe(400);
  });
});
