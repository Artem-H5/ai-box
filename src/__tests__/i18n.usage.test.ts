import fg from 'fast-glob';
import fs from 'node:fs';
import path from 'node:path';
import en from '@/locales/en/common.json';
import uk from '@/locales/uk/common.json';

const rx = [
  /(?:\b|[^.])t\(\s*['"]([^'"]+)['"]/g,
  /i18n\.t\(\s*['"]([^'"]+)['"]/g,
  /<Trans[^>]*i18nKey=['"]([^'"]+)['"]/g,
];

function collectKeys(obj: Record<string, unknown>, prefix = ''): Set<string> {
  const out = new Set<string>();
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      for (const kk of collectKeys(v as Record<string, unknown>, key))
        out.add(kk);
    } else out.add(key);
  }
  return out;
}

describe('i18n usage coverage', () => {
  it('all used keys exist in en/uk', async () => {
    const files = await fg(['src/**/*.{ts,tsx}', '!src/**/__tests__/**']);
    const used = new Set<string>();
    for (const f of files) {
      const s = fs.readFileSync(path.resolve(f), 'utf8');
      for (const re of rx) {
        let m: RegExpExecArray | null;
        const r = new RegExp(re);
        r.lastIndex = 0;
        while ((m = r.exec(s)) !== null) {
          const key = m[1];
          if (/[\\/]/.test(key)) continue;
          used.add(key);
        }
      }
    }

    const enKeys = collectKeys(en as Record<string, unknown>);
    const ukKeys = collectKeys(uk as Record<string, unknown>);

    const missingEn = [...used].filter((k) => !enKeys.has(k));
    const missingUk = [...used].filter((k) => !ukKeys.has(k));

    if (missingEn.length > 0 || missingUk.length > 0) {
      const msg = [
        missingEn.length ? `Missing in EN: ${missingEn.join(', ')}` : '',
        missingUk.length ? `Missing in UK: ${missingUk.join(', ')}` : '',
      ]
        .filter(Boolean)
        .join(' | ');
      throw new Error(msg);
    }

    const unusedEn = [...enKeys].filter((k) => !used.has(k));
    const unusedUk = [...ukKeys].filter((k) => !used.has(k));
    if (unusedEn.length > 0 || unusedUk.length > 0) {
      // eslint-disable-next-line no-console
      console.warn(
        [
          unusedEn.length ? `Unused EN keys: ${unusedEn.join(', ')}` : '',
          unusedUk.length ? `Unused UK keys: ${unusedUk.join(', ')}` : '',
        ]
          .filter(Boolean)
          .join(' | ')
      );
    }
  });
});
