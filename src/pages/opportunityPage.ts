import { Page } from '@playwright/test';
import { RecordPage } from './recordPage';

export class OpportunityPage extends RecordPage {
  constructor(page: Page) { super(page, 'Opportunity'); }

  async createOpportunity(d: { name: string; amount: string; closeDate: string; stage?: string }) {
    await this.openCreate();
    await this.fill('name', d.name);
    if (d.stage) await this.select('stage', d.stage);
    await this.fillAmount(d.amount);
    await this.fillDate('closeDate', d.closeDate);
    await this.save();
    return this.currentId();
  }
}


