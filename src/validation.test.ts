import { describe, expect, it } from 'vitest';
import { parseQuantity } from './validation';

describe('parseQuantity', () => {
  it('treats blank input as zero', () => {
    expect(parseQuantity('')).toEqual({ valid: true, value: 0 });
    expect(parseQuantity('   ')).toEqual({ valid: true, value: 0 });
  });

  it('accepts non-negative whole numbers', () => {
    expect(parseQuantity('101')).toEqual({ valid: true, value: 101 });
    expect(parseQuantity('0')).toEqual({ valid: true, value: 0 });
  });

  it.each(['-1', '1.5', 'abc', 'NaN', 'Infinity'])('rejects invalid input %s', (input) => {
    expect(parseQuantity(input).valid).toBe(false);
    expect(parseQuantity(input).value).toBeNull();
  });

  it('rejects values larger than the safe integer range', () => {
    expect(parseQuantity('9007199254740992')).toMatchObject({ valid: false, value: null });
  });
});
