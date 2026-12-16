import { describe, expect, it } from 'vitest';
import { validateResistors } from '../circuitValidation';

describe('validateResistors', () => {
  it('accepts valid resistor values', () => {
    const result = validateResistors([
      { id: 1, resistance: 100 },
      { id: 2, resistance: 220 },
    ]);

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
    expect(result.message).toBe('');
  });

  it('rejects an empty resistor list', () => {
    const result = validateResistors([]);

    expect(result.isValid).toBe(false);
    expect(result.message).toBe(
      'Add at least one resistor to continue.'
    );
  });

  it('rejects empty resistance values', () => {
    const result = validateResistors([
      { id: 1, resistance: '' },
    ]);

    expect(result.isValid).toBe(false);
    expect(result.errors[1]).toBe(
      'Resistance must be greater than 0 Ω.'
    );
  });

  it('rejects zero and negative resistance values', () => {
    const result = validateResistors([
      { id: 1, resistance: 0 },
      { id: 2, resistance: -10 },
    ]);

    expect(result.isValid).toBe(false);
    expect(Object.keys(result.errors)).toHaveLength(2);
  });

  it('rejects non-finite resistance values', () => {
    const result = validateResistors([
      { id: 1, resistance: Infinity },
      { id: 2, resistance: NaN },
    ]);

    expect(result.isValid).toBe(false);
    expect(Object.keys(result.errors)).toHaveLength(2);
  });
});
