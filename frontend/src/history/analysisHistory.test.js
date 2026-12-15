import { beforeEach, describe, expect, it } from 'vitest';
import {
  getAnalysisHistory,
  saveDCAnalysis,
  saveACAnalysis,
  deleteAnalysis,
  clearAnalysisHistory
} from './analysisHistory';

function createStorage() {
  const data = new Map();

  return {
    getItem(key) {
      return data.has(key) ? data.get(key) : null;
    },
    setItem(key, value) {
      data.set(key, value);
    },
    removeItem(key) {
      data.delete(key);
    }
  };
}

describe('analysisHistory', () => {
  let storage;

  beforeEach(() => {
    storage = createStorage();
  });

  it('returns an empty array initially', () => {
    expect(getAnalysisHistory(storage)).toEqual([]);
  });

  it('saves and retrieves a DC analysis', () => {
    const inputs = { voltage: 12, resistance: 100 };
    const results = { current: 0.12, power: 1.44 };

    const record = saveDCAnalysis(inputs, results, storage);

    expect(record.type).toBe('DC');
    expect(record.inputs).toEqual(inputs);
    expect(record.results).toEqual(results);
    expect(getAnalysisHistory(storage)).toHaveLength(1);
  });

  it('saves and retrieves an AC analysis', () => {
    const inputs = {
      voltage: 12,
      frequency: 50,
      resistance: 100,
      inductance: 100,
      capacitance: 100
    };
    const results = {
      current: 0.05,
      impedance: 240,
      powerFactor: 0.42,
      circuitType: 'Capacitive'
    };

    const record = saveACAnalysis(inputs, results, storage);

    expect(record.type).toBe('AC');
    expect(record.title).toBe('AC Series RLC Analysis');
    expect(record.inputs).toEqual(inputs);
    expect(record.results).toEqual(results);
    expect(getAnalysisHistory(storage)).toHaveLength(1);
  });

  it('keeps DC and AC records together', () => {
    saveDCAnalysis({ voltage: 12, resistance: 100 }, { current: 0.12 }, storage);
    saveACAnalysis({ voltage: 12, frequency: 50 }, { impedance: 240 }, storage);

    const history = getAnalysisHistory(storage);

    expect(history).toHaveLength(2);
    expect(history[0].type).toBe('AC');
    expect(history[1].type).toBe('DC');
  });

  it('deletes a selected record', () => {
    const first = saveDCAnalysis({ voltage: 12 }, { current: 0.12 }, storage);
    saveACAnalysis({ voltage: 24 }, { current: 0.1 }, storage);

    const updated = deleteAnalysis(first.id, storage);

    expect(updated).toHaveLength(1);
    expect(updated[0].type).toBe('AC');
  });

  it('clears all analysis history', () => {
    saveDCAnalysis({ voltage: 12 }, { current: 0.12 }, storage);
    saveACAnalysis({ voltage: 24 }, { current: 0.1 }, storage);

    clearAnalysisHistory(storage);

    expect(getAnalysisHistory(storage)).toEqual([]);
  });

  it('keeps only the latest 50 records', () => {
    for (let i = 1; i <= 55; i += 1) {
      saveDCAnalysis({ voltage: i }, { current: i }, storage);
    }

    const history = getAnalysisHistory(storage);

    expect(history).toHaveLength(50);
    expect(history[0].inputs.voltage).toBe(55);
    expect(history[49].inputs.voltage).toBe(6);
  });

  it('handles corrupted stored data safely', () => {
    storage.setItem('circuitsage-analysis-history', 'invalid-json');

    expect(getAnalysisHistory(storage)).toEqual([]);
  });
});
