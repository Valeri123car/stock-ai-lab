// PostToolUse hook (Edit|Write): požene linter samo za spremenjeno datoteko.
// Izhod 2 + stderr = kršitve se vrnejo agentu, da jih popravi.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const KOREN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** Kateri linter pripada datoteki; null, če je ne preverjamo. */
export function izberiPreverjanje(datoteka, koren = KOREN) {
  const rel = path.relative(koren, path.resolve(koren, datoteka)).split(path.sep).join('/');
  if (/^frontend\/(?!node_modules\/|dist\/|coverage\/).+\.(ts|tsx|js|jsx|mjs)$/.test(rel)) {
    return { vrsta: 'oxlint', pot: rel.slice('frontend/'.length) };
  }
  const java = rel.match(/^backend\/src\/(main|test)\/java\/(.+\.java)$/);
  if (java) return { vrsta: 'checkstyle', pot: java[2] };
  return null;
}

function pozeni({ vrsta, pot }) {
  if (vrsta === 'oxlint') {
    const bin = path.join(KOREN, 'frontend/node_modules/oxlint/bin/oxlint');
    if (!existsSync(bin)) return { manjka: 'oxlint ni nameščen (poženi npm ci v frontend/)' };
    return spawnSync(process.execPath, [bin, '--deny-warnings', pot], {
      cwd: path.join(KOREN, 'frontend'),
      encoding: 'utf8',
    });
  }
  const windows = process.platform === 'win32';
  const argumenti = ['-B', '-ntp', '-q', 'checkstyle:check', `-Dcheckstyle.includes=${pot}`];
  // pot gre skozi cmd.exe, zato dovolimo samo znake, ki so v imenih Java datotek
  if (!/^[\w$/.-]+$/.test(pot)) return { manjka: `nepričakovano ime datoteke: ${pot}` };
  // ".\\" je nujen: cmd.exe ob NoDefaultCurrentDirectoryInExePath ne išče v trenutni mapi
  return spawnSync(windows ? 'cmd.exe' : './mvnw', windows ? ['/c', '.\\mvnw.cmd', ...argumenti] : argumenti, {
    cwd: path.join(KOREN, 'backend'),
    encoding: 'utf8',
  });
}

function glavno() {
  const vhod = JSON.parse(readFileSync(0, 'utf8'));
  const datoteka = vhod.tool_input?.file_path;
  const preverjanje = datoteka && izberiPreverjanje(datoteka);
  if (!preverjanje) return 0;

  const r = pozeni(preverjanje);
  if (r.manjka || r.error) {
    process.stderr.write(`Hook lint: ${r.manjka ?? r.error.message}\n`);
    return 1; // ne blokira, samo opozori
  }
  if (r.status === 0) return 0;
  process.stderr.write(`${preverjanje.vrsta} je našel kršitve v ${datoteka}:\n${r.stdout}${r.stderr}`);
  return 2;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exitCode = glavno();
}
