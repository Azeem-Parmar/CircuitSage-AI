import { beforeEach, describe, expect, it } from 'vitest';
import {
  getAnalysisHistory,
  saveDCAnalysis,
  deleteAnalysis,
  clearAnalysisHistory
} from './analysisHistory';

function createStorage() {
  const data = new Map();

  return {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key)
  };
}

describe('Analysis History', () => {
  let storage;

  beforeEach(() => {
    storage = createStorage();
  });

  it('returns an empty history initially', () => {
    expect(getAnalysisHistory(storage)).toEqual([]);
  });

  it('saves and retrieves a DC analysis', () => {
    const record = saveDCAnalysis(
      { voltage: 12, resistance: 100 },
      { current: 0.12, power: 1.44 },
      storage
    );

    expect(getAnalysisHistory(storage)).toHaveLength(1);
    expect(record.inputs.voltage).toBe(12);
    expect(record.results.current).toBe(0.12);
    expect(record.type).toBe('DC');
  });

  it('deletes a selected analysis', () => {
    const record = saveDCAnalysis({}, {}, storage);

    deleteAnalysis(record.id, storage);

    expect(getAnalysisHistory(storage)).toHaveLength(0);
  });

  it('clears the complete history', () => {
    saveDCAnalysis({}, {}, storage);
    saveDCAnalysis({}, {}, storage);

    clearAnalysisHistory(storage);

    expect(getAnalysisHistory(storage)).toEqual([]);
  });

  it('keeps only the latest 50 records', () => {
    for (let i = 0; i < 55; i += 1) {
      saveDCAnalysis({ voltage: i }, {}, storage);
    }

    expect(getAnalysisHistory(storage)).toHaveLength(50);
    expect(getAnalysisHistory(storage)[0].inputs.voltage).toBe(54);
  });

  it('handles corrupted stored data safely', () => {
    storage.setItem('circuitsage-analysis-history', 'invalid-json');

    expect(getAnalysisHistory(storage)).toEqual([]);
  });
});
