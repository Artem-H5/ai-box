export type MemoryImportance = 'high' | 'normal' | 'low';

export type MemoryFact = {
  text: string;
  importance: MemoryImportance;
  updatedAt: number;
};

export type ExtractedFact = {
  text: string;
  importance: MemoryImportance;
};

export type StoredMemoryItem =
  | string
  | {
      text?: unknown;
      importance?: unknown;
      updatedAt?: unknown;
    };

export function normalizeStoredMemory(raw: unknown): MemoryFact[] {
  if (!Array.isArray(raw)) return [];
  return (raw as StoredMemoryItem[])
    .map((item): MemoryFact | null => {
      if (typeof item === 'string') {
        const t = item.trim();
        return t ? { text: t, importance: 'normal', updatedAt: 0 } : null;
      }
      if (item && typeof item === 'object') {
        const obj = item as Record<string, unknown>;
        const text = typeof obj.text === 'string' ? obj.text.trim() : '';
        const impRaw =
          typeof obj.importance === 'string'
            ? obj.importance.toLowerCase()
            : 'normal';
        const importance: MemoryImportance =
          impRaw === 'high' || impRaw === 'normal' || impRaw === 'low'
            ? (impRaw as MemoryImportance)
            : 'normal';
        const updatedAt = typeof obj.updatedAt === 'number' ? obj.updatedAt : 0;
        return text ? { text, importance, updatedAt } : null;
      }
      return null;
    })
    .filter((v): v is MemoryFact => v !== null);
}

export function normalizeApiExtractedFacts(raw: unknown): ExtractedFact[] {
  if (!Array.isArray(raw)) return [];
  const allowed: Record<string, true> = { high: true, normal: true, low: true };
  return (raw as unknown[])
    .map((it): ExtractedFact | null => {
      if (typeof it === 'string') {
        const t = it.trim();
        return t ? { text: t, importance: 'normal' } : null;
      }
      if (it && typeof it === 'object') {
        const obj = it as Record<string, unknown>;
        const text = typeof obj.text === 'string' ? obj.text.trim() : '';
        const impRaw =
          typeof obj.importance === 'string'
            ? obj.importance.toLowerCase()
            : 'normal';
        const importance: MemoryImportance = allowed[impRaw]
          ? (impRaw as MemoryImportance)
          : 'normal';
        return text ? { text, importance } : null;
      }
      return null;
    })
    .filter((v): v is ExtractedFact => v !== null && v.text.length > 0);
}

export function toMemoryFacts(
  extracted: ExtractedFact[],
  now: number
): MemoryFact[] {
  return extracted.map((f) => ({ ...f, updatedAt: now }));
}

export function pickEvictionCandidate(memory: MemoryFact[]): MemoryFact | null {
  const byOldest = (a: MemoryFact, b: MemoryFact) => a.updatedAt - b.updatedAt;
  const lows = memory.filter((m) => m.importance === 'low').sort(byOldest);
  if (lows.length > 0) return lows[0] ?? null;
  const normals = memory
    .filter((m) => m.importance === 'normal')
    .sort(byOldest);
  if (normals.length > 0) return normals[0] ?? null;
  return null;
}

export function dedupeNewFacts(
  existing: MemoryFact[],
  newFacts: MemoryFact[]
): MemoryFact[] {
  const existingSet = new Set(existing.map((f) => f.text.trim().toLowerCase()));
  return newFacts.filter((f) => !existingSet.has(f.text.trim().toLowerCase()));
}
