import { describe, expect, it } from 'vitest';
import { preberi } from './demo-bliznjice';

describe('demo bližnjice', () => {
  it.only('prebere JSON', () => {
    expect(preberi('{"a":1}')).toEqual({ a: 1 });
  });

  it.skip('neveljaven JSON vrne null', () => {
    expect(preberi('{')).toBeNull();
  });
});
