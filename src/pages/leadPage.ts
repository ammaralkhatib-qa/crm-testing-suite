import { Page, expect } from '@playwright/test';
import { RecordPage } from './recordPage';

export class LeadPage extends RecordPage {
  constructor(page: Page) { super(page, 'Lead'); }

  async createLead(d: { lastName: string; firstName?: string; email?: string; account?: string }) {
    await this.openCreate();
    if (d.firstName) await this.fill('firstName', d.firstName);
    await this.fill('lastName', d.lastName);
    if (d.account) await this.fill('accountName', d.account);
    if (d.email) await this.fillEmail(d.email);
    await this.save();
    return this.currentId();
  }

  /** Opens the Convert screen from the lead detail view and converts with the chosen target records. */
  async convert(id: string, opts: { account?: boolean; contact?: boolean; opportunity?: { name: string; amount: string; closeDate: string; stage?: string } }) {
    await this.openDetail(id);
    await this.page.locator('[data-action="convert"]').first().click();
    await this.page.waitForURL(/#Lead\/convert/);
    const scopes = this.page.locator('input.check-scope');
    await scopes.first().waitFor();
    if (opts.account) await scopes.nth(0).check();
    if (opts.contact) await scopes.nth(1).check();
    if (opts.opportunity) {
      const o = opts.opportunity;
      await scopes.nth(2).check();
      await this.fillAmount(o.amount);
      await this.fillDate('closeDate', o.closeDate);
      await this.page.locator('input[data-name="name"]:visible').last().fill(o.name);
    }
    await this.page.locator('button[data-action="convert"]').click();
    await this.page.waitForURL(new RegExp(`#Lead/view/${id}`));
    await expect(this.detailField('status')).toContainText('Converted');
  }
}


