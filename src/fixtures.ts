import { test as base, expect } from '@playwright/test';
import { CrmClient } from './api/crmClient';
import { BASE_URL } from '../playwright.config';

let counter = 0;

export interface Fixtures {
  /** Unique, greppable prefix for every record this test creates, e.g. QA-AUTO-1764265000000-1 */
  tag: string;
  /** API client; deletes every record it created after the test. */
  crm: CrmClient;
}

export const test = base.extend<Fixtures>({
  tag: async ({}, use) => {
    await use(`QA-AUTO-${Date.now()}-${++counter}`);
  },
  crm: async ({ tag }, use) => {
    const client = await CrmClient.create(BASE_URL, tag);
    try {
      await use(client);
    } finally {
      await client.cleanup();
    }
  },
});

export { expect };
