import { Page } from '@playwright/test';
import { RecordPage } from './recordPage';

export class ContactPage extends RecordPage {
  constructor(page: Page) { super(page, 'Contact'); }

  async createContact(d: { lastName: string; firstName?: string; email?: string }) {
    await this.openCreate();
    if (d.firstName) await this.fill('firstName', d.firstName);
    await this.fill('lastName', d.lastName);
    if (d.email) await this.fillEmail(d.email);
    await this.save();
  }
}
