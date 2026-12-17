import { describe, expect, it } from 'vitest';
import { PRODUCTS } from './catalog';

describe('product catalog', () => {
  it('contains six products with unique IDs and integer-cent prices', () => {
    expect(PRODUCTS).toHaveLength(6);
    expect(new Set(PRODUCTS.map((product) => product.id)).size).toBe(PRODUCTS.length);

    PRODUCTS.forEach((product) => {
      expect(product.id).not.toBe('');
      expect(product.name).not.toBe('');
      expect(Number.isSafeInteger(product.unitPriceCents)).toBe(true);
      expect(product.unitPriceCents).toBeGreaterThan(0);
    });
  });
});
