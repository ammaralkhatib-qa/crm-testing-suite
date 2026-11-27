import { Page } from '@playwright/test';
import { RecordPage } from './recordPage';

export class CasePage extends RecordPage {
  constructor(page: Page) { super(page, 'Case'); }

  async createCase(d: { name: string; status?: string; priority?: string }) {
    await this.openCreate();
    await this.fill('name', d.name);
    if (d.status) await this.select('status', d.status);
    if (d.priority) await this.select('priority', d.priority);
    await this.save();
    return this.currentId();
  }

  /** Change status from the edit form. */
  async changeStatus(id: string, status: string) {
    await this.openEdit(id);
    await this.select('status', status);
    await this.save();
    await this.currentId();
  }
}
