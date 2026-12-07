import { describe, expect, it, vi } from 'vitest';
import { DEMO_EMAIL, DEMO_GESLO, prijaviZEposto } from './prijava';

const odjemalec = (napaka: { message: string } | null = null) => ({
  signInWithPassword: vi.fn().mockResolvedValue({ error: napaka }),
});

describe('prijaviZEposto', () => {
  it('ob uspehu vrne null in pošlje e-pošto brez presledkov', async () => {
    const auth = odjemalec();

    expect(await prijaviZEposto(auth, '  a@example.com ', ' geslo s presledkom ')).toBeNull();
    expect(auth.signInWithPassword).toHaveBeenCalledWith({ email: 'a@example.com', password: ' geslo s presledkom ' });
  });

  it.each([
    ['', 'x', 'Vpiši veljavno e-pošto.'],
    ['brez-afne', 'x', 'Vpiši veljavno e-pošto.'],
    ['a@example.com', '', 'Vpiši geslo.'],
  ])('neveljaven vnos (%s, %s) ne pokliče strežnika', async (email, geslo, sporocilo) => {
    const auth = odjemalec();

    expect(await prijaviZEposto(auth, email, geslo)).toBe(sporocilo);
    expect(auth.signInWithPassword).not.toHaveBeenCalled();
  });

  it.each([
    ['Invalid login credentials', 'Napačna e-pošta ali geslo.'],
    ['Email not confirmed', 'Račun še ni potrjen.'],
    ['Failed to fetch', 'Prijava ni uspela: Failed to fetch'],
  ])('napako »%s« prevede v razumljivo sporočilo', async (message, sporocilo) => {
    expect(await prijaviZEposto(odjemalec({ message }), 'a@example.com', 'x')).toBe(sporocilo);
  });

  it('ob izjemi vrne sporočilo namesto da bi jo vrgel', async () => {
    const auth = { signInWithPassword: vi.fn().mockRejectedValue(new Error('ni omrežja')) };

    expect(await prijaviZEposto(auth, 'a@example.com', 'x')).toBe('Prijava ni uspela: ni omrežja');
  });

  it('predizpolnjen demo račun je veljaven vnos in gre do strežnika', async () => {
    const auth = odjemalec();

    expect(await prijaviZEposto(auth, DEMO_EMAIL, DEMO_GESLO)).toBeNull();
    expect(auth.signInWithPassword).toHaveBeenCalledWith({ email: 'test123@example.com', password: 'geslo123' });
  });
});
