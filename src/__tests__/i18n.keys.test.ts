import en from '@/locales/en/common.json';
import uk from '@/locales/uk/common.json';

function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) => {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      return collectKeys(v as Record<string, unknown>, key);
    }
    return [key];
  });
}

function extractPlaceholders(value: string): string[] {
  const re = /{{\s*([\w.-]+)\s*}}/g;
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(value)) !== null) out.push(m[1]);
  return out;
}

function getNestedValue(obj: unknown, path: string[]): unknown {
  let current: unknown = obj;
  for (const key of path) {
    if (
      current &&
      typeof current === 'object' &&
      !Array.isArray(current) &&
      Object.prototype.hasOwnProperty.call(
        current as Record<string, unknown>,
        key
      )
    ) {
      current = (current as Record<string, unknown>)[key];
    } else {
      return undefined;
    }
  }
  return current;
}

describe('i18n common keys', () => {
  it('has the same keys in en and uk, non-empty values, and matching placeholders', () => {
    const enKeys = collectKeys(en as Record<string, unknown>);
    const ukKeys = collectKeys(uk as Record<string, unknown>);

    expect(new Set(ukKeys)).toEqual(new Set(enKeys));

    for (const key of enKeys) {
      const enVal = getNestedValue(en, key.split('.'));
      const ukVal = getNestedValue(uk, key.split('.'));

      expect(typeof enVal).toBe('string');
      expect(typeof ukVal).toBe('string');
      expect((enVal as string).trim().length).toBeGreaterThan(0);
      expect((ukVal as string).trim().length).toBeGreaterThan(0);

      const enPh = extractPlaceholders(enVal as string).sort();
      const ukPh = extractPlaceholders(ukVal as string).sort();
      expect(ukPh).toEqual(enPh);
    }
  });
});
