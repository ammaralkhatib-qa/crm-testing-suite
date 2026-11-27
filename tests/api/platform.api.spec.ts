import { test, expect } from '../../src/fixtures';

test.describe('Search, filters, export, audit, access (API)', () => {
  test('[TC-SRCH-010] text search and attribute filter return only prefixed records, sorted @smoke', async ({ crm, tag }) => {
    await crm.create_('Contact', { lastName: `${tag}-b` });
    await crm.create_('Contact', { lastName: `${tag}-a` });
    await crm.create_('Contact', { lastName: `other-${tag}` });
    const byText = await crm.list('Contact', `textFilter=${encodeURIComponent(tag)}&orderBy=lastName&order=asc&select=lastName`);
    const names = byText.list.map(r => r.lastName as string);
    // the quick text filter matches word prefixes, so "other-<tag>" is not returned
    expect(names).toEqual([`${tag}-a`, `${tag}-b`]);
    const byFilter = await crm.list('Contact', `where[0][type]=startsWith&where[0][attribute]=lastName&where[0][value]=${tag}&select=lastName`);
    expect(byFilter.list).toHaveLength(2);
    const contains = await crm.list('Contact', `where[0][type]=contains&where[0][attribute]=lastName&where[0][value]=${tag}`);
    expect(contains.list).toHaveLength(3);
  });

  test('[TC-DUP-010] second contact with the same e-mail is blocked with 409 unless the check is skipped @regression', async ({ crm, tag }) => {
    const email = `${tag.toLowerCase()}@example.com`;
    await crm.create_('Contact', { lastName: tag, emailAddress: email });
    const dup = await crm.call('POST', 'Contact', { lastName: tag, emailAddress: email });
    expect(dup.status()).toBe(409);
    expect(dup.headers()['x-status-reason']).toBe('duplicate');
    expect((await dup.json())[0].emailAddress).toBe(email);
    const forced = await crm.create_('Contact', { lastName: tag, emailAddress: email }, { 'X-Skip-Duplicate-Check': 'true' });
    expect(forced.id).toBeTruthy();
  });

  test('[TC-EXP-010] CSV export contains the selected record and only that record @regression', async ({ crm, tag }) => {
    const a = await crm.create_('Contact', { firstName: 'Exp', lastName: `${tag}-export` });
    await crm.create_('Contact', { lastName: `${tag}-not-exported` });
    const job = await (await crm.call('POST', 'Export', { entityType: 'Contact', ids: [a.id], format: 'csv' })).json();
    const csv = await (await crm.call('GET', `Attachment/file/${job.id}`)).text();
    const lines = csv.trim().split(/\r?\n/);
    expect(lines[0]).toContain('lastName');
    expect(lines).toHaveLength(2);
    expect(csv).toContain(`${tag}-export`);
    expect(csv).not.toContain('not-exported');
  });

  test('[TC-AUD-010] create and field changes are recorded in the record history @regression', async ({ crm, tag }) => {
    const lead = await crm.create_('Lead', { lastName: tag });
    await crm.update('Lead', lead.id, { status: 'Assigned' });
    const stream = await (await crm.call('GET', `Lead/${lead.id}/stream?maxSize=10`)).json();
    const types = stream.list.map((n: any) => n.type);
    expect(types).toContain('Create');
    expect(types).toContain('Update');
  });

  test('[TC-ACL-010] requests without valid credentials are rejected @smoke', async ({ playwright, baseURL }) => {
    const anon = await playwright.request.newContext({ baseURL: `${baseURL}/api/v1/` });
    expect((await anon.get('Lead?maxSize=1')).status()).toBe(401);
    const bad = await playwright.request.newContext({
      baseURL: `${baseURL}/api/v1/`,
      extraHTTPHeaders: { 'Espo-Authorization': Buffer.from('admin:wrong-password').toString('base64') },
    });
    expect((await bad.get('Lead?maxSize=1')).status()).toBe(401);
  });

  test('[TC-ACL-011] the demo ships a Sales Manager role with team-scoped assignment (read-only check) @regression', async ({ crm }) => {
    const roles = await crm.list('Role' as any, 'maxSize=10&select=name,assignmentPermission,exportPermission');
    const role = roles.list.find(r => r.name === 'Sales Manager');
    expect(role).toBeTruthy();
    expect(role!.assignmentPermission).toBe('team');
  });
});



