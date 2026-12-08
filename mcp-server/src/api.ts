import type { Config } from './config.ts';

/** Napaka backenda z besedilom in napakami po poljih (oblika ApiExceptionHandler). */
export class ApiNapaka extends Error {
  readonly status: number;
  readonly napake: Record<string, string>;

  constructor(status: number, message: string, napake: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.napake = napake;
  }
}

type Fetch = typeof fetch;

interface Zeton {
  vrednost: string;
  /** čas v ms, ko žeton poteče (z rezervo) */
  poteka: number;
}

/**
 * Odjemalec za StockLab API. Prijavi se kot agentni račun prek Supabase (e-pošta in geslo, ADR 0011),
 * žeton hrani v pomnilniku, ga obnovi pred potekom in ob odgovoru 401 enkrat poskusi znova.
 */
export class StocklabApi {
  private readonly config: Config;
  private readonly fetch: Fetch;
  private readonly zdaj: () => number;
  private zeton: Zeton | null = null;

  constructor(config: Config, fetchFn: Fetch = fetch, zdaj: () => number = Date.now) {
    this.config = config;
    this.fetch = fetchFn;
    this.zdaj = zdaj;
  }

  async get<T>(pot: string, params?: Record<string, string | undefined>): Promise<T> {
    return this.zahtevek<T>('GET', pot, undefined, params);
  }

  async post<T>(pot: string, telo?: unknown): Promise<T> {
    return this.zahtevek<T>('POST', pot, telo);
  }

  private async zahtevek<T>(metoda: string, pot: string, telo?: unknown,
                            params?: Record<string, string | undefined>): Promise<T> {
    const url = new URL(this.config.apiUrl + pot);
    for (const [k, v] of Object.entries(params ?? {})) {
      if (v !== undefined && v !== '') url.searchParams.set(k, v);
    }
    let res = await this.poslji(metoda, url, telo, false);
    if (res.status === 401) {
      res = await this.poslji(metoda, url, telo, true);   // žeton je morda preklican: nova prijava
    }
    if (!res.ok) {
      let sporocilo = `${res.status} ${res.statusText}`.trim();
      let napake: Record<string, string> = {};
      try {
        const data = await res.json() as { message?: string; napake?: Record<string, string> };
        if (data?.message) sporocilo = data.message;
        if (data?.napake) napake = data.napake;
      } catch {
        // telo ni JSON
      }
      throw new ApiNapaka(res.status, sporocilo, napake);
    }
    return (res.status === 204 ? undefined : await res.json()) as T;
  }

  private async poslji(metoda: string, url: URL, telo: unknown, novaPrijava: boolean): Promise<Response> {
    const zeton = await this.dostopniZeton(novaPrijava);
    const headers: Record<string, string> = { Authorization: `Bearer ${zeton}` };
    if (telo !== undefined) headers['Content-Type'] = 'application/json';
    return this.fetch(url, { method: metoda, headers, body: telo === undefined ? undefined : JSON.stringify(telo) });
  }

  private async dostopniZeton(novaPrijava: boolean): Promise<string> {
    if (!novaPrijava && this.zeton && this.zeton.poteka > this.zdaj()) {
      return this.zeton.vrednost;
    }
    const res = await this.fetch(`${this.config.supabaseUrl}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: { apikey: this.config.supabaseAnonKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: this.config.email, password: this.config.geslo }),
    });
    if (!res.ok) {
      // geslo in odgovor Supabase ne gresta v sporočilo
      throw new ApiNapaka(res.status, `Prijava agentnega računa ni uspela (${res.status}). `
        + 'Preveri STOCKLAB_AGENT_EMAIL, STOCKLAB_AGENT_PASSWORD in STOCKLAB_SUPABASE_*.');
    }
    const data = await res.json() as { access_token: string; expires_in: number };
    this.zeton = { vrednost: data.access_token, poteka: this.zdaj() + (data.expires_in - 60) * 1000 };
    return data.access_token;
  }
}
