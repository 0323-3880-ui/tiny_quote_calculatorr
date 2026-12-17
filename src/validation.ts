export interface QuantityValidation {
  valid: boolean;
  value: number | null;
  error?: string;
}

export function parseQuantity(input: string): QuantityValidation {
  const value = input.trim();

  // Blank quantity fields are treated as zero.
  if (value === '') {
    return { valid: true, value: 0 };
  }

  if (!/^\d+$/.test(value)) {
    return {
      valid: false,
      value: null,
      error: 'Quantity must be a non-negative whole number.',
    };
  }

  const quantity = Number(value);
  if (!Number.isSafeInteger(quantity)) {
    return {
      valid: false,
      value: null,
      error: 'Quantity is too large to calculate safely.',
    };
  }

  return { valid: true, value: quantity };
}
