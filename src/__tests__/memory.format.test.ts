import { normalizeApiExtractedFacts } from '@/app/lib/memory';

describe('normalizeApiExtractedFacts', () => {
  it('formats and filters mixed input correctly', () => {
    const input = [
      '  Hello  ',
      { text: 'Urgent', importance: 'HIGH' },
      { text: ' note ', importance: 'low' },
      { text: '' },
      null,
      123,
      { text: 'Weird', importance: 'unknown' },
    ] as unknown[];

    const out = normalizeApiExtractedFacts(input);

    expect(out).toEqual([
      { text: 'Hello', importance: 'normal' },
      { text: 'Urgent', importance: 'high' },
      { text: 'note', importance: 'low' },
      { text: 'Weird', importance: 'normal' },
    ]);
  });
});
