import { describe, expect, it } from 'vitest';
import { calculateLine } from './pricing';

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
