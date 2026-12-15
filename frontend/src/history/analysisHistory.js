const STORAGE_KEY = 'circuitsage-analysis-history';
const MAX_HISTORY = 50;

export function getAnalysisHistory(storage = globalThis.localStorage) {
  try {
    const records = JSON.parse(storage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(records) ? records : [];
  } catch {
    return [];
  }
}

function createAnalysisRecord(type, title, inputs, results) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    type,
    title,
    inputs: { ...inputs },
    results: { ...results },
    createdAt: new Date().toISOString()
  };
}

function saveAnalysisRecord(record, storage) {
  const history = getAnalysisHistory(storage);
  const updatedHistory = [record, ...history].slice(0, MAX_HISTORY);

  storage.setItem(STORAGE_KEY, JSON.stringify(updatedHistory));

  return record;
}

export function saveDCAnalysis(inputs, results, storage = globalThis.localStorage) {
  const record = createAnalysisRecord(
    'DC',
    'DC Circuit Analysis',
    inputs,
    results
  );

  return saveAnalysisRecord(record, storage);
}

export function saveACAnalysis(inputs, results, storage = globalThis.localStorage) {
  const record = createAnalysisRecord(
    'AC',
    'AC Series RLC Analysis',
    inputs,
    results
  );

  return saveAnalysisRecord(record, storage);
}

export function deleteAnalysis(id, storage = globalThis.localStorage) {
  const updatedHistory = getAnalysisHistory(storage).filter(
    record => record.id !== id
  );

  storage.setItem(STORAGE_KEY, JSON.stringify(updatedHistory));

  return updatedHistory;
}

export function clearAnalysisHistory(storage = globalThis.localStorage) {
  storage.removeItem(STORAGE_KEY);
}
