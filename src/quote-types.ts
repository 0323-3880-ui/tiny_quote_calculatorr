import type { QuoteTotals } from './pricing';

export interface QuoteLineSnapshot {
  productId: string;
  productName: string;
  unitPriceCents: number;
  quantity: number;
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  discountApplied: boolean;
}

export interface SavedQuote {
  id: string;
  timestamp: string;
  lineItems: QuoteLineSnapshot[];
  totals: QuoteTotals;
}
