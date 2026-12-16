import { describe, expect, it } from 'vitest';
import { calculatePreviewResistance } from '../circuitPreview';

describe('calculatePreviewResistance', () => {
  it('calculates series resistance', () => {
    expect(
      calculatePreviewResistance(
        [{ resistance: 100 }, { resistance: 200 }],
        'series'
      )
    ).toBe(300);
  });

  it('calculates parallel resistance', () => {
    expect(
      calculatePreviewResistance(
        [{ resistance: 100 }, { resistance: 100 }],
        'parallel'
      )
    ).toBe(50);
  });

  it('returns null for an empty resistor list', () => {
    expect(calculatePreviewResistance([], 'series')).toBeNull();
  });

  it('returns null for invalid resistance values', () => {
    expect(
      calculatePreviewResistance(
        [{ resistance: 100 }, { resistance: 0 }],
        'series'
      )
    ).toBeNull();
  });

  it('returns null for an unsupported connection', () => {
    expect(
      calculatePreviewResistance([{ resistance: 100 }], 'mixed')
    ).toBeNull();
  });
});
