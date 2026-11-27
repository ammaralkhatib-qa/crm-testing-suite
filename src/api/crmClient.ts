import { APIRequestContext, APIResponse, request } from '@playwright/test';

export type Entity = 'Lead' | 'Contact' | 'Account' | 'Opportunity' | 'Case';
export type Json = Record<string, any>;

interface Tracked { entity: Entity; id: string }

const DEMO_USER = process.env.CRM_USER ?? 'admin';
const DEMO_PASS = process.env.CRM_PASS ?? '1'; // published public demo credentials

/** Thin EspoCRM REST client that remembers every record it creates so tests can clean up. */
export class CrmClient {
  private created: Tracked[] = [];

  private constructor(private ctx: APIRequestContext, readonly prefix: string) {}

  static async create(baseURL: string, prefix: string): Promise<CrmClient> {
    const auth = Buffer.from(`${DEMO_USER}:${DEMO_PASS}`).toString('base64');
    const ctx = await request.newContext({
      baseURL: `${baseURL}/api/v1/`,
      extraHTTPHeaders: { 'Espo-Authorization': auth, 'Content-Type': 'application/json' },
    });
    return new CrmClient(ctx, prefix);
  }

  /** Raw call with a small retry for gateway errors from the shared demo. */
  async call(method: 'GET' | 'POST' | 'PUT' | 'DELETE', url: string, data?: Json, headers?: Record<string, string>): Promise<APIResponse> {
    let res!: APIResponse;
    for (let attempt = 0; attempt < 4; attempt++) {
      res = await this.ctx.fetch(url, { method, data, headers });
      if (![502, 503, 504].includes(res.status())) return res;
      await new Promise(r => setTimeout(r, 2000 * (attempt + 1)));
    }
    return res;
  }

  async create_(entity: Entity, data: Json, headers?: Record<string, string>): Promise<Json> {
    const res = await this.call('POST', entity, data, headers);
    if (!res.ok()) throw new Error(`Create ${entity} failed: ${res.status()} ${res.headers()['x-status-reason'] ?? ''} ${await res.text()}`);
    const body = await res.json();
    this.track(entity, body.id);
    return body;
  }

  async get(entity: Entity, id: string): Promise<Json> {
    const res = await this.call('GET', `${entity}/${id}`);
    if (!res.ok()) throw new Error(`Get ${entity}/${id} failed: ${res.status()}`);
    return res.json();
  }

  async update(entity: Entity, id: string, data: Json): Promise<Json> {
    const res = await this.call('PUT', `${entity}/${id}`, data);
    if (!res.ok()) throw new Error(`Update ${entity}/${id} failed: ${res.status()} ${await res.text()}`);
    return res.json();
  }

  async list(entity: Entity, params: string): Promise<{ total: number; list: Json[] }> {
    const res = await this.call('GET', `${entity}?${params}`);
    if (!res.ok()) throw new Error(`List ${entity} failed: ${res.status()}`);
    return res.json();
  }

  track(entity: Entity, id: string) {
    if (!this.created.some(t => t.entity === entity && t.id === id)) this.created.push({ entity, id });
  }

  /** Delete everything created by this client. Only records carrying our prefix are ever deleted. */
  async cleanup(): Promise<void> {
    for (const t of [...this.created].reverse()) {
      const res = await this.call('GET', `${t.entity}/${t.id}`);
      if (res.status() === 404) continue;
      if (!res.ok()) continue;
      const rec = await res.json();
      const label = `${rec.name ?? ''} ${rec.lastName ?? ''}`;
      if (!label.includes('QA-AUTO-')) continue;
      await this.call('DELETE', `${t.entity}/${t.id}`);
    }
    this.created = [];
    await this.ctx.dispose();
  }
}
