import { describe, expect, it } from 'vitest';
import { calculateLine, calculateQuote } from './pricing';

describe('calculateLine', () => {
  it('does not discount 99 units', () => {
    expect(calculateLine(250, 99)).toMatchObject({
      subtotalCents: 24_750,
      discountCents: 0,
      totalCents: 24_750,
      discountApplied: false,
    });
  });

  it('discounts exactly 100 units', () => {
    expect(calculateLine(250, 100)).toMatchObject({
      subtotalCents: 25_000,
      discountCents: 2_500,
      totalCents: 22_500,
      discountApplied: true,
    });
  });

  it('discounts 101 units', () => {
    expect(calculateLine(250, 101)).toMatchObject({
      subtotalCents: 25_250,
      discountCents: 2_525,
      totalCents: 22_725,
      discountApplied: true,
    });
  });

  it('rounds the discount once per line to the nearest cent', () => {
    expect(calculateLine(1, 101).discountCents).toBe(10);
    expect(calculateLine(5, 101).discountCents).toBe(51);
  });

  it('supports zero quantity', () => {
    expect(calculateLine(999, 0)).toMatchObject({
      subtotalCents: 0,
      discountCents: 0,
      totalCents: 0,
      discountApplied: false,
    });
  });

  it.each([-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'rejects invalid quantity %s',
    (quantity) => {
      expect(() => calculateLine(100, quantity)).toThrow(RangeError);
    },
  );
});

describe('calculateQuote', () => {
  it('discounts only the qualifying line in a mixed quote', () => {
    const quote = calculateQuote([
      { unitPriceCents: 100, quantity: 100 },
      { unitPriceCents: 200, quantity: 99 },
    ]);

    expect(quote).toMatchObject({
      subtotalCents: 29_800,
      discountCents: 1_000,
      totalCents: 28_800,
    });
    expect(quote.lines[0].discountCents).toBe(1_000);
    expect(quote.lines[1].discountCents).toBe(0);
  });

  it('returns zero totals for an empty quote', () => {
    expect(calculateQuote([])).toEqual({
      lines: [],
      subtotalCents: 0,
      discountCents: 0,
      totalCents: 0,
    });
  });
});
