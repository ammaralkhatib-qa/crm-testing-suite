import { chromium, request } from '@playwright/test';
import { CrmClient } from '../src/api/crmClient';
import { BASE_URL } from '../playwright.config';
(async () => {
  const tag = `QA-AUTO-shot-${Date.now()}`;
  const crm = await CrmClient.create(BASE_URL, tag);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  try {
    const lead = await crm.create_('Lead', { firstName: 'Ada', lastName: tag, emailAddress: `${tag.toLowerCase()}@example.com` });
    await p.goto(`${BASE_URL}/?login=1&l=en_US#Lead/convert/id=${lead.id}`);
    await p.locator('input.check-scope').first().waitFor();
    await p.locator('input.check-scope').nth(0).check();
    await p.locator('input.check-scope').nth(1).check();
    await p.locator('input.check-scope').nth(2).check();
    await p.waitForTimeout(800);
    await p.screenshot({ path: 'docs/screenshots/lead-convert.png' });
    const c = await crm.create_('Contact', { lastName: tag, emailAddress: `${tag.toLowerCase()}@example.com` });
    await p.goto(`${BASE_URL}/?login=1&l=en_US#Contact/create`);
    await p.locator('.record button[data-action="save"]').first().waitFor();
    await p.locator('.record input[data-name="lastName"]').first().fill(tag);
    await p.locator('.record .field[data-name="emailAddress"] input.email-address').first().fill(`${tag.toLowerCase()}@example.com`);
    await p.keyboard.press('Tab');
    await p.locator('.record button[data-action="save"]').first().click();
    await p.locator('.modal-dialog').waitFor();
    await p.screenshot({ path: 'docs/screenshots/duplicate-detection.png' });
    void c;
  } finally { await b.close(); await crm.cleanup(); }
})();



