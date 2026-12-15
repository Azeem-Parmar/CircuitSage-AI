import { useState } from 'react';
import {
  History,
  Trash2,
  Eye,
  X,
  Activity,
  Clock,
  Zap,
  Gauge,
  AlertCircle
} from 'lucide-react';

import {
  getAnalysisHistory,
  deleteAnalysis,
  clearAnalysisHistory
} from './analysisHistory';

function AnalysisHistory() {
  const [records, setRecords] = useState(() => getAnalysisHistory());
  const [selectedRecord, setSelectedRecord] = useState(null);

  const handleDelete = (id) => {
    const updated = deleteAnalysis(id);
    setRecords(updated);

    if (selectedRecord?.id === id) {
      setSelectedRecord(null);
    }
  };

  const handleClear = () => {
    if (records.length === 0) return;

    const confirmed = window.confirm(
      'Are you sure you want to clear all analysis history?'
    );

    if (!confirmed) return;

    clearAnalysisHistory();
    setRecords([]);
    setSelectedRecord(null);
  };

  const formatDate = (date) => new Date(date).toLocaleString();

  const formatValue = (value, digits = 4) => {
    if (value === null || value === undefined) return 'N/A';
    if (typeof value === 'number') return Number(value.toFixed(digits));
    return value;
  };

  const isAC = selectedRecord?.type === 'AC';

  return (
    <div className="page-content history-page">
      <div className="history-header">
        <div>
          <div className="eyebrow">CIRCUITSAGE AI / WORKSPACE</div>
          <h1>Analysis History</h1>
          <p>Review and manage your previous circuit calculations.</p>
        </div>

        <button
          className="secondary-button"
          onClick={handleClear}
          disabled={records.length === 0}
        >
          <Trash2 size={16} />
          Clear History
        </button>
      </div>

      <div className="history-summary">
        <div className="history-summary-icon">
          <History size={22} />
        </div>

        <div>
          <span>Total Saved Analyses</span>
          <h2>{records.length}</h2>
        </div>
      </div>

      {records.length === 0 ? (
        <div className="history-empty">
          <div className="history-empty-icon">
            <AlertCircle size={32} />
          </div>

          <h2>No analysis history yet</h2>

          <p>
            Your completed DC and AC circuit calculations will appear here.
          </p>
        </div>
      ) : (
        <div className="history-layout">
          <div className="history-list">
            <h2>Recent Analyses</h2>

            {records.map((record) => (
              <div
                key={record.id}
                className={`history-record ${
                  selectedRecord?.id === record.id ? 'selected' : ''
                }`}
              >
                <div className="history-record-icon">
                  <Activity size={20} />
                </div>

                <div className="history-record-info">
                  <h3>{record.title}</h3>

                  <span>
                    <Clock size={13} />
                    {formatDate(record.createdAt)}
                  </span>

                  <small>
                    {record.type === 'AC'
                      ? `${record.inputs.voltage} V · ${record.inputs.frequency} Hz`
                      : `${record.inputs.voltage} V · ${record.inputs.resistance} Ω`}
                  </small>
                </div>

                <div className="history-record-actions">
                  <button
                    title="View analysis"
                    onClick={() => setSelectedRecord(record)}
                  >
                    <Eye size={17} />
                  </button>

                  <button
                    title="Delete analysis"
                    onClick={() => handleDelete(record.id)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="history-details">
            {selectedRecord ? (
              <>
                <div className="history-details-header">
                  <div>
                    <span>
                      {selectedRecord.type || 'DC'} ANALYSIS DETAILS
                    </span>
                    <h2>{selectedRecord.title}</h2>
                  </div>

                  <button
                    onClick={() => setSelectedRecord(null)}
                    title="Close details"
                  >
                    <X size={18} />
                  </button>
                </div>

                <p className="history-date">
                  {formatDate(selectedRecord.createdAt)}
                </p>

                <h3>Input Parameters</h3>

                <div className="history-detail-grid">
                  <div>
                    <span>{isAC ? 'RMS Voltage' : 'Voltage'}</span>
                    <strong>{selectedRecord.inputs.voltage} V</strong>
                  </div>

                  <div>
                    <span>Resistance</span>
                    <strong>{selectedRecord.inputs.resistance} Ω</strong>
                  </div>

                  {isAC && (
                    <>
                      <div>
                        <span>Frequency</span>
                        <strong>{selectedRecord.inputs.frequency} Hz</strong>
                      </div>

                      <div>
                        <span>Inductance</span>
                        <strong>{selectedRecord.inputs.inductance} mH</strong>
                      </div>

                      <div>
                        <span>Capacitance</span>
                        <strong>{selectedRecord.inputs.capacitance} µF</strong>
                      </div>
                    </>
                  )}
                </div>

                <h3>Calculated Results</h3>

                {isAC ? (
                  <div className="history-result-grid">
                    <div>
                      <Zap size={18} />
                      <span>RMS Current</span>
                      <strong>{formatValue(selectedRecord.results.current)} A</strong>
                    </div>

                    <div>
                      <Gauge size={18} />
                      <span>Impedance</span>
                      <strong>{formatValue(selectedRecord.results.impedance)} Ω</strong>
                    </div>

                    <div>
                      <Activity size={18} />
                      <span>Inductive Reactance</span>
                      <strong>{formatValue(selectedRecord.results.inductiveReactance)} Ω</strong>
                    </div>

                    <div>
                      <Activity size={18} />
                      <span>Capacitive Reactance</span>
                      <strong>{formatValue(selectedRecord.results.capacitiveReactance)} Ω</strong>
                    </div>

                    <div>
                      <Activity size={18} />
                      <span>Net Reactance</span>
                      <strong>{formatValue(selectedRecord.results.netReactance)} Ω</strong>
                    </div>

                    <div>
                      <Gauge size={18} />
                      <span>Phase Angle</span>
                      <strong>{formatValue(selectedRecord.results.phaseAngleDegrees)}°</strong>
                    </div>

                    <div>
                      <Gauge size={18} />
                      <span>Power Factor</span>
                      <strong>{formatValue(selectedRecord.results.powerFactor)}</strong>
                    </div>

                    <div>
                      <Zap size={18} />
                      <span>Real Power</span>
                      <strong>{formatValue(selectedRecord.results.realPower)} W</strong>
                    </div>

                    <div>
                      <Zap size={18} />
                      <span>Apparent Power</span>
                      <strong>{formatValue(selectedRecord.results.apparentPower)} VA</strong>
                    </div>

                    <div>
                      <Zap size={18} />
                      <span>Reactive Power</span>
                      <strong>{formatValue(selectedRecord.results.reactivePower)} VAR</strong>
                    </div>

                    <div>
                      <Activity size={18} />
                      <span>Resonant Frequency</span>
                      <strong>
                        {formatValue(selectedRecord.results.resonantFrequency)} Hz
                      </strong>
                    </div>

                    <div>
                      <Gauge size={18} />
                      <span>Circuit Type</span>
                      <strong>{selectedRecord.results.circuitType || 'N/A'}</strong>
                    </div>
                  </div>
                ) : (
                  <div className="history-result-grid">
                    <div>
                      <Zap size={18} />
                      <span>Current</span>
                      <strong>{formatValue(selectedRecord.results.current)} A</strong>
                    </div>

                    <div>
                      <Gauge size={18} />
                      <span>Power</span>
                      <strong>{formatValue(selectedRecord.results.power)} W</strong>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="history-details-empty">
                <Eye size={28} />
                <h3>Select an analysis</h3>
                <p>
                  Choose a saved calculation to inspect its inputs and results.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AnalysisHistory;
