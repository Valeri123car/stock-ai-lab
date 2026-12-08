import { z } from 'zod';

/** Nastavitve strežnika iz okoljskih spremenljivk. Poverilnice nikoli niso v repozitoriju. */
const Nastavitve = z.object({
  STOCKLAB_API_URL: z.url().default('http://localhost:8080'),
  STOCKLAB_SUPABASE_URL: z.url(),
  STOCKLAB_SUPABASE_ANON_KEY: z.string().min(1),
  STOCKLAB_AGENT_EMAIL: z.email(),
  STOCKLAB_AGENT_PASSWORD: z.string().min(1),
});

export interface Config {
  apiUrl: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  email: string;
  geslo: string;
}

/** Prebere in preveri okolje; ob napaki našteje manjkajoče spremenljivke, vrednosti pa ne izpiše. */
export function preberiConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const r = Nastavitve.safeParse(env);
  if (!r.success) {
    const polja = [...new Set(r.error.issues.map(i => i.path.join('.')))].join(', ');
    throw new Error(`Manjkajoče ali neveljavne okoljske spremenljivke: ${polja}. Glej mcp-server/.env.example.`);
  }
  const e = r.data;
  return {
    apiUrl: e.STOCKLAB_API_URL.replace(/\/+$/, ''),
    supabaseUrl: e.STOCKLAB_SUPABASE_URL.replace(/\/+$/, ''),
    supabaseAnonKey: e.STOCKLAB_SUPABASE_ANON_KEY,
    email: e.STOCKLAB_AGENT_EMAIL,
    geslo: e.STOCKLAB_AGENT_PASSWORD,
  };
}
