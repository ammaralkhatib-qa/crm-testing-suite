import { request } from '@playwright/test';

/**
 * Removes leftovers of crashed runs: only records whose name contains "QA-AUTO-" and that are older than one hour.
 * Run with --dry to list instead of delete.
 */
const BASE = process.env.CRM_BASE_URL ?? 'https://demo.us.espocrm.com';
const dry = process.argv.includes('--dry');
const ENTITIES = ['Opportunity', 'Contact', 'Account', 'Lead', 'Case'];

(async () => {
  const ctx = await request.newContext({
    baseURL: `${BASE}/api/v1/`,
    extraHTTPHeaders: { 'Espo-Authorization': Buffer.from(`${process.env.CRM_USER ?? 'admin'}:${process.env.CRM_PASS ?? '1'}`).toString('base64') },
  });
  const cutoff = Date.now() - 3600_000;
  let found = 0;
  for (const entity of ENTITIES) {
    const res = await ctx.get(`${entity}?maxSize=200&select=name,createdAt&where[0][type]=contains&where[0][attribute]=name&where[0][value]=QA-AUTO-`);
    const body = await res.json();
    for (const r of body.list ?? []) {
      if (!String(r.name).includes('QA-AUTO-') || Date.parse(r.createdAt.replace(' ', 'T') + 'Z') > cutoff) continue;
      found++;
      console.log(`${dry ? 'would delete' : 'deleting'} ${entity} ${r.id} ${r.name}`);
      if (!dry) await ctx.delete(`${entity}/${r.id}`);
    }
  }
  console.log(`${found} leftover record(s)`);
  await ctx.dispose();
})();
