import { describe, expect, it } from 'vitest';
import { calculateWaveformMetrics } from '../waveformMetrics';

describe('calculateWaveformMetrics', () => {
  it('calculates sine wave metrics', () => {
    const result = calculateWaveformMetrics({
      type: 'sine',
      amplitude: 5,
      frequency: 50,
      offset: 0
    });

    expect(result.maxVoltage).toBe(5);
    expect(result.minVoltage).toBe(-5);
    expect(result.peakToPeakVoltage).toBe(10);
    expect(result.rmsVoltage).toBeCloseTo(5 / Math.sqrt(2));
    expect(result.averageVoltage).toBe(0);
    expect(result.angularFrequency).toBeCloseTo(2 * Math.PI * 50);
    expect(result.period).toBeCloseTo(0.02);
  });

  it('calculates square wave RMS voltage', () => {
    const result = calculateWaveformMetrics({
      type: 'square',
      amplitude: 5
    });

    expect(result.rmsVoltage).toBe(5);
  });

  it('calculates triangle wave RMS voltage', () => {
    const result = calculateWaveformMetrics({
      type: 'triangle',
      amplitude: 6
    });

    expect(result.rmsVoltage).toBeCloseTo(6 / Math.sqrt(3));
  });

  it('calculates sawtooth wave RMS voltage', () => {
    const result = calculateWaveformMetrics({
      type: 'sawtooth',
      amplitude: 6
    });

    expect(result.rmsVoltage).toBeCloseTo(6 / Math.sqrt(3));
  });

  it('includes DC offset in RMS and voltage limits', () => {
    const result = calculateWaveformMetrics({
      type: 'sine',
      amplitude: 4,
      frequency: 50,
      offset: 3
    });

    expect(result.maxVoltage).toBe(7);
    expect(result.minVoltage).toBe(-1);
    expect(result.rmsVoltage).toBeCloseTo(Math.sqrt(17));
    expect(result.averageVoltage).toBe(3);
  });

  it('handles zero amplitude with DC offset', () => {
    const result = calculateWaveformMetrics({
      amplitude: 0,
      offset: 4
    });

    expect(result.rmsVoltage).toBe(4);
    expect(result.maxVoltage).toBe(4);
    expect(result.minVoltage).toBe(4);
    expect(result.peakToPeakVoltage).toBe(0);
  });

  it('rejects unsupported waveform types', () => {
    expect(() =>
      calculateWaveformMetrics({ type: 'noise' })
    ).toThrow('Unsupported waveform type');
  });

  it('rejects negative amplitude', () => {
    expect(() =>
      calculateWaveformMetrics({ amplitude: -5 })
    ).toThrow('Amplitude must be a non-negative number');
  });

  it('rejects invalid frequency', () => {
    expect(() =>
      calculateWaveformMetrics({ frequency: 0 })
    ).toThrow('Frequency must be greater than zero');
  });

  it('rejects invalid DC offset', () => {
    expect(() =>
      calculateWaveformMetrics({ offset: NaN })
    ).toThrow('DC offset must be a finite number');
  });
});
