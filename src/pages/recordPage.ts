import { Locator, Page, expect } from '@playwright/test';
import { Entity } from '../api/crmClient';

/** Shared behaviour for EspoCRM create/edit forms, detail views and list views. */
export class RecordPage {
  constructor(protected page: Page, readonly entity: Entity) {}

  /** The demo signs visitors in on the first load (?login=1); later navigation only changes the hash route. */
  async go(route: string) {
    if (this.page.url() === 'about:blank') {
      await this.page.goto(`/?login=1&l=en_US#${route}`);
    } else {
      await this.page.evaluate(r => { location.hash = r; }, route);
    }
  }

  async openCreate() {
    await this.go(`${this.entity}/create`);
    await this.page.locator('.record button[data-action="save"]').first().waitFor();
  }

  async openDetail(id: string) {
    await this.go(`${this.entity}/view/${id}`);
    await this.page.locator('.detail .field[data-name]').first().waitFor();
  }

  async openEdit(id: string) {
    await this.go(`${this.entity}/edit/${id}`);
    await this.page.locator('.record button[data-action="save"]').first().waitFor();
  }

  async openList() {
    await this.go(`${this.entity}/list`);
    await this.page.locator('.search-container .text-filter').waitFor();
  }

  /** Fill a plain text input by field name. */
  async fill(field: string, value: string) {
    await this.page.locator(`.record input[data-name="${field}"]:visible`).first().fill(value);
    await this.page.keyboard.press('Tab');
  }

  /** Currency inputs are formatted as you type, so they need real key presses. */
  async fillAmount(value: string) {
    const input = this.page.locator('input[data-name="amount"]:visible').first();
    await input.click();
    await input.pressSequentially(value);
    await this.page.keyboard.press('Tab');
  }

  /** The demo uses MM/DD/YYYY and the date picker only accepts typed keys; takes an ISO date (YYYY-MM-DD). */
  async fillDate(field: string, iso: string) {
    const [y, m, d] = iso.split('-');
    const input = this.page.locator(`input[data-name="${field}"]:visible`).first();
    await input.click();
    await input.pressSequentially(`${m}/${d}/${y}`);
    await this.page.keyboard.press('Tab');
  }

  async fillEmail(value: string) {
    await this.page.locator('.record .field[data-name="emailAddress"] input.email-address').first().fill(value);
  }

  /** Pick an option of a selectize enum field by its stored value. */
  async select(field: string, value: string) {
    const f = this.page.locator(`.record .field[data-name="${field}"]`).first();
    await f.locator('.selectize-control').click();
    await this.page.locator(`.selectize-dropdown:visible .option[data-value="${value}"]`).click();
  }

  async save() {
    await this.page.locator('.record button[data-action="save"]').first().click();
  }

  /** Validation messages currently shown on the form. */
  errors(): Locator {
    return this.page.locator('.popover-content');
  }

  /** Id of the record shown in the current detail URL. */
  async currentId(): Promise<string> {
    await this.page.waitForURL(new RegExp(`#${this.entity}/view/\\w+`));
    return this.page.url().split('/view/')[1];
  }

  detailField(field: string): Locator {
    return this.page.locator(`.detail .field[data-name="${field}"]`).first();
  }

  async expectDetail(field: string, text: string | RegExp) {
    await expect(this.detailField(field)).toContainText(text);
  }

  // ---- list view ----
  async search(text: string) {
    const box = this.page.locator('.search-container .text-filter');
    await box.fill(text);
    await box.press('Enter');
  }

  rows(): Locator {
    return this.page.locator('.list-container tr[data-id]');
  }
}




