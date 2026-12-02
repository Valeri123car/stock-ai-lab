// PreToolUse hook (Bash|PowerShell): zavrne uničujoče ukaze tudi v oblikah, ki jih pravila "deny"
// z ujemanjem predpone ne ujamejo (npr. "git push origin veja -uf", "rm -r -f").
// To je varovalo pred pomoto, ne varnostna meja.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** Odstrani heredoc in besedilo v narekovajih, da omemba ukaza v sporočilu commita ni blokirana. */
function brezBesedila(ukaz) {
  return ukaz
    .replace(/<<-?\s*(['"]?)(\w+)\1[^\n]*\n[\s\S]*?\n\s*\2(?=\s|\)|$)/g, ' ')
    .replace(/@'[\s\S]*?\n'@|@"[\s\S]*?\n"@/g, ' ')
    .replace(/'[^']*'|"(?:\\.|[^"\\])*"/g, ' _ ');
}

const imaZastavico = (argumenti, crka, dolga) =>
  argumenti.some((a) => a === dolga || new RegExp(`^-[a-zA-Z]*${crka}[a-zA-Z]*$`).test(a));

function razlogZaDel(del) {
  const besede = del.trim().split(/\s+/);
  if (besede[0] === 'sudo') besede.shift();
  const [program, ...argumenti] = besede;

  if (program === 'rm' || program?.endsWith('/rm')) {
    const rekurzivno = imaZastavico(argumenti, 'r', '--recursive') || imaZastavico(argumenti, 'R', '--recursive');
    if (rekurzivno && imaZastavico(argumenti, 'f', '--force')) return 'rekurzivno prisilno brisanje (rm -rf)';
  }
  if (/^(remove-item|ri|rm|del|rd|rmdir)$/i.test(program ?? '')) {
    if (argumenti.some((a) => /^-r(e(c(u(r(s(e)?)?)?)?)?)?$/i.test(a))
      && argumenti.some((a) => /^-fo(r(c(e)?)?)?$/i.test(a))) {
      return 'rekurzivno prisilno brisanje (Remove-Item -Recurse -Force)';
    }
  }
  if (program === 'git') {
    // preskoči globalne možnosti: git -C mapa -c kljuc=vrednost <podukaz>
    let i = 0;
    while (argumenti[i]?.startsWith('-')) i += ['-C', '-c'].includes(argumenti[i]) ? 2 : 1;
    const podukaz = argumenti[i];
    const ostalo = argumenti.slice(i + 1);
    if (podukaz === 'push'
      && (ostalo.some((a) => a.startsWith('--force') || a.startsWith('+')) || imaZastavico(ostalo, 'f', '--force'))) {
      return 'prisilni push (git push --force)';
    }
    if (podukaz === 'reset' && ostalo.includes('--hard')) return 'git reset --hard';
    if (podukaz === 'clean' && imaZastavico(ostalo, 'f', '--force')) return 'git clean -f';
  }
  return null;
}

/** Vrne razlog za zavrnitev ali null, če je ukaz dovoljen. */
export function razlogZavrnitve(ukaz) {
  for (const del of brezBesedila(ukaz).split(/&&|\|\||[;|&\n(){}`]/)) {
    const razlog = razlogZaDel(del);
    if (razlog) return razlog;
  }
  return null;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const vhod = JSON.parse(readFileSync(0, 'utf8'));
  const razlog = razlogZavrnitve(vhod.tool_input?.command ?? '');
  if (razlog) {
    process.stderr.write(`Ukaz je zavrnjen: ${razlog}. Glej AGENTS.md, "Varnostne omejitve".\n`);
    process.exitCode = 2;
  }
}
