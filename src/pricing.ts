export const DISCOUNT_THRESHOLD = 100;
export const DISCOUNT_RATE_PERCENT = 10;

const PERCENT_DENOMINATOR = 100;

export interface CalculatedLine {
  unitPriceCents: number;
  quantity: number;
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  discountApplied: boolean;
}

export interface QuoteTotals {
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
}

export interface CalculatedQuote extends QuoteTotals {
  lines: CalculatedLine[];
}

function assertNonNegativeInteger(value: number, label: string): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${label} must be a non-negative whole number`);
  }
}

export function calculateLine(unitPriceCents: number, quantity: number): CalculatedLine {
  assertNonNegativeInteger(unitPriceCents, 'Unit price');
  assertNonNegativeInteger(quantity, 'Quantity');

  const subtotalCents = unitPriceCents * quantity;
  if (!Number.isSafeInteger(subtotalCents)) {
    throw new RangeError('Line subtotal is too large to calculate safely');
  }

  const discountApplied = quantity >= DISCOUNT_THRESHOLD;

  // Round the discount once per qualifying line to the nearest cent.
  const discountCents = discountApplied
    ? Math.round((subtotalCents * DISCOUNT_RATE_PERCENT) / PERCENT_DENOMINATOR)
    : 0;

  return {
    unitPriceCents,
    quantity,
    subtotalCents,
    discountCents,
    totalCents: subtotalCents - discountCents,
    discountApplied,
  };
}

export function calculateQuote(
  lines: { unitPriceCents: number; quantity: number }[],
): CalculatedQuote {
  const calculatedLines = lines.map((line) => calculateLine(line.unitPriceCents, line.quantity));
  const subtotalCents = calculatedLines.reduce((sum, line) => sum + line.subtotalCents, 0);
  const discountCents = calculatedLines.reduce((sum, line) => sum + line.discountCents, 0);

  return {
    lines: calculatedLines,
    subtotalCents,
    discountCents,
    totalCents: subtotalCents - discountCents,
  };
}
