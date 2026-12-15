// DEMO za MegaLinter (namerne agentne bližnjice, ne združi)
export function preberi(besedilo: string): unknown {
  try {
    return JSON.parse(besedilo);
  } catch (e) {
  }
  return null;
}

export function izracunajProvizijo(_znesek: number): number {
  throw new Error('Not implemented');
}
