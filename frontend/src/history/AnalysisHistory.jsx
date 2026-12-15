
import { useMemo, useState } from 'react';
import {
  History,
  Trash2,
  Eye,
  X,
  Activity,
  Clock,
  Zap,
  Gauge,
  AlertCircle,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  FileSearch,
  Download,
  FileSpreadsheet
} from 'lucide-react';

import {
  getAnalysisHistory,
  deleteAnalysis,
  clearAnalysisHistory
} from './analysisHistory';

import {
  exportHistoryCSV,
  exportHistoryPDF
} from './analysisExport';

function AnalysisHistory() {
  const [records, setRecords] = useState(() => getAnalysisHistory());
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [sortOrder, setSortOrder] = useState('newest');

  const statistics = useMemo(() => ({
    total: records.length,
    dc: records.filter((record) => (record.type || 'DC') === 'DC').length,
    ac: records.filter((record) => record.type === 'AC').length
  }), [records]);

  const filteredRecords = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return [...records]
      .filter((record) => {
        const type = record.type || 'DC';

        const matchesType =
          typeFilter === 'ALL' || type === typeFilter;

        const searchableText = [
          record.title,
          type,
          ...Object.values(record.inputs || {})
        ].join(' ').toLowerCase();

        const matchesSearch =
          !query || searchableText.includes(query);

        return matchesType && matchesSearch;
      })
      .sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime() || 0;
        const dateB = new Date(b.createdAt).getTime() || 0;

        return sortOrder === 'newest'
          ? dateB - dateA
          : dateA - dateB;
      });
  }, [records, searchQuery, typeFilter, sortOrder]);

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

  const handleExportCSV = () => {
    exportHistoryCSV(filteredRecords);
  };

  const handleExportPDF = () => {
    const success = exportHistoryPDF(filteredRecords);

    if (!success) {
      window.alert(
        'Unable to open the PDF report. Please allow pop-ups.'
      );
    }
  };

  const formatDate = (date) => new Date(date).toLocaleString();

  const formatValue = (value, digits = 4) => {
    if (value === null || value === undefined) return 'N/A';

    if (typeof value === 'number') {
      return Number(value.toFixed(digits));
    }

    return value;
  };

  const isAC = selectedRecord?.type === 'AC';

  return (
    <div className="page-content history-page">
      <div className="history-header">
        <div>
          <div className="eyebrow">CIRCUITSAGE AI / WORKSPACE</div>
          <h1>Analysis History</h1>
          <p>
            Review, search and manage your previous circuit calculations.
          </p>
        </div>

        <div className="history-header-actions">
          <button
            className="secondary-button"
            onClick={handleExportCSV}
            disabled={filteredRecords.length === 0}
          >
            <FileSpreadsheet size={16} />
            Export CSV
          </button>

          <button
            className="secondary-button"
            onClick={handleExportPDF}
            disabled={filteredRecords.length === 0}
          >
            <Download size={16} />
            Export PDF
          </button>

          <button
            className="secondary-button"
            onClick={handleClear}
            disabled={records.length === 0}
          >
            <Trash2 size={16} />
            Clear History
          </button>
        </div>
      </div>

      <div className="history-statistics">
        <div className="history-summary">
          <div className="history-summary-icon">
            <History size={22} />
          </div>
          <div>
            <span>Total Saved Analyses</span>
            <h2>{statistics.total}</h2>
          </div>
        </div>

        <div className="history-summary">
          <div className="history-summary-icon dc">
            <Activity size={22} />
          </div>
          <div>
            <span>DC Analyses</span>
            <h2>{statistics.dc}</h2>
          </div>
        </div>

        <div className="history-summary">
          <div className="history-summary-icon ac">
            <Zap size={22} />
          </div>
          <div>
            <span>AC Analyses</span>
            <h2>{statistics.ac}</h2>
          </div>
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
        <>
          <div className="history-toolbar">
            <div className="history-search">
              <Search size={17} />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by title, voltage, resistance..."
                aria-label="Search analysis history"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  title="Clear search"
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="history-filter-group">
              <div className="history-filter">
                <SlidersHorizontal size={15} />
                <select
                  value={typeFilter}
                  onChange={(event) => setTypeFilter(event.target.value)}
                  aria-label="Filter by analysis type"
                >
                  <option value="ALL">All Types</option>
                  <option value="DC">DC Only</option>
                  <option value="AC">AC Only</option>
                </select>
              </div>

              <div className="history-filter">
                <ArrowUpDown size={15} />
                <select
                  value={sortOrder}
                  onChange={(event) => setSortOrder(event.target.value)}
                  aria-label="Sort analysis history"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>
            </div>
          </div>

          <div className="history-results-count">
            Showing <strong>{filteredRecords.length}</strong> of{' '}
            <strong>{records.length}</strong> analyses
          </div>

          {filteredRecords.length === 0 ? (
            <div className="history-filter-empty">
              <div className="history-empty-icon">
                <FileSearch size={30} />
              </div>
              <h2>No matching analyses</h2>
              <p>
                Try another search term or change the selected filter.
              </p>
              <button
                className="secondary-button"
                onClick={() => {
                  setSearchQuery('');
                  setTypeFilter('ALL');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="history-layout">
              <div className="history-list">
                <h2>Saved Analyses</h2>

                {filteredRecords.map((record) => (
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
                        aria-label={`View ${record.title}`}
                        onClick={() => setSelectedRecord(record)}
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        title="Delete analysis"
                        aria-label={`Delete ${record.title}`}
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
                        aria-label="Close details"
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
                        <strong>
                          {selectedRecord.inputs.resistance} Ω
                        </strong>
                      </div>

                      {isAC && (
                        <>
                          <div>
                            <span>Frequency</span>
                            <strong>
                              {selectedRecord.inputs.frequency} Hz
                            </strong>
                          </div>
                          <div>
                            <span>Inductance</span>
                            <strong>
                              {selectedRecord.inputs.inductance} mH
                            </strong>
                          </div>
                          <div>
                            <span>Capacitance</span>
                            <strong>
                              {selectedRecord.inputs.capacitance} µF
                            </strong>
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
                          <strong>
                            {formatValue(selectedRecord.results.current)} A
                          </strong>
                        </div>
                        <div>
                          <Gauge size={18} />
                          <span>Impedance</span>
                          <strong>
                            {formatValue(selectedRecord.results.impedance)} Ω
                          </strong>
                        </div>
                        <div>
                          <Activity size={18} />
                          <span>Inductive Reactance</span>
                          <strong>
                            {formatValue(selectedRecord.results.inductiveReactance)} Ω
                          </strong>
                        </div>
                        <div>
                          <Activity size={18} />
                          <span>Capacitive Reactance</span>
                          <strong>
                            {formatValue(selectedRecord.results.capacitiveReactance)} Ω
                          </strong>
                        </div>
                        <div>
                          <Activity size={18} />
                          <span>Net Reactance</span>
                          <strong>
                            {formatValue(selectedRecord.results.netReactance)} Ω
                          </strong>
                        </div>
                        <div>
                          <Gauge size={18} />
                          <span>Phase Angle</span>
                          <strong>
                            {formatValue(selectedRecord.results.phaseAngleDegrees)}°
                          </strong>
                        </div>
                        <div>
                          <Gauge size={18} />
                          <span>Power Factor</span>
                          <strong>
                            {formatValue(selectedRecord.results.powerFactor)}
                          </strong>
                        </div>
                        <div>
                          <Zap size={18} />
                          <span>Real Power</span>
                          <strong>
                            {formatValue(selectedRecord.results.realPower)} W
                          </strong>
                        </div>
                        <div>
                          <Zap size={18} />
                          <span>Apparent Power</span>
                          <strong>
                            {formatValue(selectedRecord.results.apparentPower)} VA
                          </strong>
                        </div>
                        <div>
                          <Zap size={18} />
                          <span>Reactive Power</span>
                          <strong>
                            {formatValue(selectedRecord.results.reactivePower)} VAR
                          </strong>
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
                          <strong>
                            {selectedRecord.results.circuitType || 'N/A'}
                          </strong>
                        </div>
                      </div>
                    ) : (
                      <div className="history-result-grid">
                        <div>
                          <Zap size={18} />
                          <span>Current</span>
                          <strong>
                            {formatValue(selectedRecord.results.current)} A
                          </strong>
                        </div>
                        <div>
                          <Gauge size={18} />
                          <span>Power</span>
                          <strong>
                            {formatValue(selectedRecord.results.power)} W
                          </strong>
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
        </>
      )}
    </div>
  );
}

export default AnalysisHistory;
