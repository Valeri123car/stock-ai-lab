import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { preberiConfig } from '../src/config.ts';

const OKOLJE = {
  STOCKLAB_SUPABASE_URL: 'https://sb.test/',
  STOCKLAB_SUPABASE_ANON_KEY: 'anon',
  STOCKLAB_AGENT_EMAIL: 'agent@example.com',
  STOCKLAB_AGENT_PASSWORD: 'skrivnost',
};

describe('preberiConfig', () => {
  it('preberiConfig_brezApiUrl_uporabiLokalniBackend', () => {
    const c = preberiConfig(OKOLJE);

    assert.equal(c.apiUrl, 'http://localhost:8080');
    assert.equal(c.supabaseUrl, 'https://sb.test');
  });

  it('preberiConfig_manjkaGeslo_nastejePoljeBrezVrednosti', () => {
    const { STOCKLAB_AGENT_PASSWORD: _geslo, ...brezGesla } = OKOLJE;

    assert.throws(() => preberiConfig({ ...brezGesla, STOCKLAB_AGENT_EMAIL: 'ni-eposta' }), (e: Error) => {
      assert.match(e.message, /STOCKLAB_AGENT_PASSWORD/);
      assert.match(e.message, /STOCKLAB_AGENT_EMAIL/);
      assert.doesNotMatch(e.message, /ni-eposta/);
      return true;
    });
  });
});
