import { beforeEach, describe, expect, it } from 'vitest';
import { loadQuotes, QUOTES_STORAGE_KEY, saveQuote } from './storage';
import type { SavedQuote } from './quote-types';

class MemoryStorage implements Storage {
  private values = new Map<string, string>();

  get length(): number {
    return this.values.size;
  }

  clear(): void {
    this.values.clear();
  }

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  key(index: number): string | null {
    return [...this.values.keys()][index] ?? null;
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
}

const quote: SavedQuote = {
  id: 'quote-1',
  timestamp: '2026-01-01T00:00:00.000Z',
  lineItems: [
    {
      productId: 'pen',
      productName: 'Gel Pen',
      unitPriceCents: 175,
      quantity: 100,
      subtotalCents: 17_500,
      discountCents: 1_750,
      totalCents: 15_750,
      discountApplied: true,
    },
  ],
  totals: { subtotalCents: 17_500, discountCents: 1_750, totalCents: 15_750 },
};

describe('quote storage', () => {
  let storage: MemoryStorage;

  beforeEach(() => {
    storage = new MemoryStorage();
  });

  it('saves and loads quotes newest first', () => {
    const secondQuote = { ...quote, id: 'quote-2' };

    expect(saveQuote(quote, storage)).toBe(true);
    expect(saveQuote(secondQuote, storage)).toBe(true);
    expect(loadQuotes(storage).map((item) => item.id)).toEqual(['quote-2', 'quote-1']);
  });

  it('returns an empty list for corrupt data', () => {
    storage.setItem(QUOTES_STORAGE_KEY, '{not-json');
    expect(loadQuotes(storage)).toEqual([]);
  });

  it('ignores malformed entries without crashing', () => {
    storage.setItem(QUOTES_STORAGE_KEY, JSON.stringify([quote, { id: 'broken' }]));
    expect(loadQuotes(storage).map((item) => item.id)).toEqual(['quote-1']);
  });
});
