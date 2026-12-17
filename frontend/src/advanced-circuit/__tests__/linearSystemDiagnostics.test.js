import { describe, it, expect } from 'vitest';
import { calculateLinearSystemResidual } from '../linearSystemDiagnostics.js';

describe('calculateLinearSystemResidual', () => {
  it('returns zero residual for an exact solution', () => {
    const result = calculateLinearSystemResidual(
      [[2, 1], [1, 3]],
      [5, 6],
      [1.8, 1.4]
    );

    expect(result.absoluteResidual).toBeCloseTo(0, 10);
    expect(result.relativeResidual).toBeCloseTo(0, 10);
  });

  it('detects a non-zero residual', () => {
    const result = calculateLinearSystemResidual(
      [[2, 0], [0, 3]],
      [4, 9],
      [1, 2]
    );

    expect(result.absoluteResidual).toBeCloseTo(3, 10);
    expect(result.relativeResidual).toBeGreaterThan(0);
  });

  it('handles differently scaled systems', () => {
    const result = calculateLinearSystemResidual(
      [[1e-10, 0], [0, 1e10]],
      [2e-10, 3e10],
      [2, 3]
    );

    expect(result.relativeResidual).toBeCloseTo(0, 10);
  });

  it('rejects mismatched dimensions', () => {
    expect(() =>
      calculateLinearSystemResidual(
        [[1, 2], [3, 4]],
        [5, 6],
        [1]
      )
    ).toThrow('dimensions must match');
  });

  it('rejects non-finite solution values', () => {
    expect(() =>
      calculateLinearSystemResidual(
        [[1]],
        [2],
        [Infinity]
      )
    ).toThrow('finite values');
  });

  it('rejects non-square matrices', () => {
    expect(() =>
      calculateLinearSystemResidual(
        [[1, 2]],
        [3],
        [1]
      )
    ).toThrow('Matrix must be square');
  });

  it('identifies an inaccurate solution using relative residual', () => {
    const result = calculateLinearSystemResidual(
      [[2, 0], [0, 3]],
      [4, 9],
      [1, 2]
    );

    expect(result.relativeResidual).toBeGreaterThan(1e-10);
  });

  it('handles extremely large and small coefficient products', () => {
    const result = calculateLinearSystemResidual(
      [[1e308, 1e-308], [0, 1]],
      [1, 1e308],
      [0, 1e308]
    );

    expect(result.absoluteResidual).toBeLessThan(1e-12);
    expect(result.relativeResidual).toBeLessThan(1e-12);
  });
});
