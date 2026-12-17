import type { QuoteLineSnapshot, SavedQuote } from './quote-types';

export const QUOTES_STORAGE_KEY = 'tiny-quote-calculator.quotes';

function getDefaultStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isSavedQuote(value: unknown): value is SavedQuote {
  if (typeof value !== 'object' || value === null) return false;

  const quote = value as Partial<SavedQuote>;
  const totals = quote.totals;

  return (
    typeof quote.id === 'string' &&
    typeof quote.timestamp === 'string' &&
    Array.isArray(quote.lineItems) &&
    quote.lineItems.every((line) => {
      if (typeof line !== 'object' || line === null) return false;
      const item = line as Partial<QuoteLineSnapshot>;

      return (
        typeof item.productId === 'string' &&
        typeof item.productName === 'string' &&
        typeof item.unitPriceCents === 'number' &&
        Number.isSafeInteger(item.unitPriceCents) &&
        typeof item.quantity === 'number' &&
        Number.isSafeInteger(item.quantity) &&
        item.quantity >= 0 &&
        typeof item.subtotalCents === 'number' &&
        Number.isSafeInteger(item.subtotalCents) &&
        typeof item.discountCents === 'number' &&
        Number.isSafeInteger(item.discountCents) &&
        typeof item.totalCents === 'number' &&
        Number.isSafeInteger(item.totalCents) &&
        typeof item.discountApplied === 'boolean'
      );
    }) &&
    typeof totals === 'object' &&
    totals !== null &&
    typeof totals.subtotalCents === 'number' &&
    Number.isSafeInteger(totals.subtotalCents) &&
    typeof totals.discountCents === 'number' &&
    Number.isSafeInteger(totals.discountCents) &&
    typeof totals.totalCents === 'number' &&
    Number.isSafeInteger(totals.totalCents)
  );
}

export function loadQuotes(storage: Storage | null = getDefaultStorage()): SavedQuote[] {
  if (!storage) return [];

  try {
    const raw = storage.getItem(QUOTES_STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isSavedQuote) : [];
  } catch {
    return [];
  }
}

export function saveQuote(quote: SavedQuote, storage: Storage | null = getDefaultStorage()): boolean {
  if (!storage) return false;

  try {
    storage.setItem(QUOTES_STORAGE_KEY, JSON.stringify([quote, ...loadQuotes(storage)]));
    return true;
  } catch {
    return false;
  }
}
