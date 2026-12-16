
import { useState } from 'react';
import {
  CircuitBoard,
  Plus,
  Trash2,
  Play,
  RotateCcw,
  Zap,
  Activity,
  AlertCircle,
} from 'lucide-react';

import { analyzeCircuit } from '../circuit/circuitEngine';
import { calculatePreviewResistance } from '../circuit/circuitPreview';
import { validateResistors } from '../circuit/circuitValidation';
import NodalAnalysisPanel from './NodalAnalysisPanel';
import MeshAnalysisPanel from './MeshAnalysisPanel';
import MixedAnalysisPanel from './MixedAnalysisPanel';
import CircuitSchematic from './CircuitSchematic';

function CircuitBuilder() {
  const [activeMode, setActiveMode] = useState('basic');

  const [voltage, setVoltage] = useState(12);
  const [connection, setConnection] = useState('series');
  const [selectedExample, setSelectedExample] = useState('');

  const [resistors, setResistors] = useState([
    { id: 1, name: 'R1', resistance: 100 },
    { id: 2, name: 'R2', resistance: 200 },
  ]);

  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  const previewResistance = calculatePreviewResistance(resistors, connection);
  const resistorValidation = validateResistors(resistors);

  const isVoltageValid =
    Number.isFinite(Number(voltage)) && Number(voltage) > 0;

  const isConfigurationValid =
    resistorValidation.isValid && isVoltageValid;

  const circuitStatus = !isConfigurationValid
    ? 'attention'
    : results
      ? 'analyzed'
      : 'ready';

  const circuitStatusLabel = {
    attention: 'NEEDS ATTENTION',
    analyzed: 'ANALYZED',
    ready: 'READY',
  }[circuitStatus];

  // Clear previous analysis whenever configuration changes.
  const clearAnalysis = () => {
    setResults(null);
    setError('');
  };

  // Load predefined circuit examples.
  const loadExample = (example) => {
    const examples = {
      series_basic: {
        voltage: 12,
        connection: 'series',
        resistors: [100, 200],
      },
      parallel_basic: {
        voltage: 12,
        connection: 'parallel',
        resistors: [100, 200, 300],
      },
      series_three: {
        voltage: 24,
        connection: 'series',
        resistors: [220, 330, 470],
      },
      parallel_equal: {
        voltage: 9,
        connection: 'parallel',
        resistors: [100, 100, 100],
      },
      parallel_four: {
        voltage: 12,
        connection: 'parallel',
        resistors: [100, 150, 220, 330],
      },
      series_high_voltage: {
        voltage: 48,
        connection: 'series',
        resistors: [1000, 2200, 3300],
      },
      series_low_voltage: {
        voltage: 5,
        connection: 'series',
        resistors: [47, 100, 220],
      },
    };

    const preset = examples[example];

    if (!preset) {
      setSelectedExample('');
      return;
    }

    setVoltage(preset.voltage);
    setConnection(preset.connection);

    setResistors(
      preset.resistors.map((resistance, index) => ({
        id: index + 1,
        name: `R${index + 1}`,
        resistance,
      }))
    );

    clearAnalysis();
    setSelectedExample(example);
  };

  // Add a resistor.
  const addResistor = () => {
    const nextId = Math.max(0, ...resistors.map((r) => r.id)) + 1;

    setResistors([
      ...resistors,
      {
        id: nextId,
        name: `R${nextId}`,
        resistance: 100,
      },
    ]);

    clearAnalysis();
    setSelectedExample('');
  };

  // Remove a resistor.
  const removeResistor = (id) => {
    setResistors(resistors.filter((r) => r.id !== id));

    clearAnalysis();
    setSelectedExample('');
  };

  // Update resistor resistance.
  const updateResistor = (id, value) => {
    setResistors(
      resistors.map((r) =>
        r.id === id
          ? { ...r, resistance: value === '' ? '' : Number(value) }
          : r
      )
    );

    clearAnalysis();
    setSelectedExample('');
  };

  // Analyze the configured basic circuit.
  const handleAnalyze = () => {
    if (!isConfigurationValid) {
      setResults(null);
      setError(
        !isVoltageValid
          ? 'Supply voltage must be greater than 0 V.'
          : resistorValidation.message
      );
      return;
    }

    try {
      const analysis = analyzeCircuit({
        voltage: Number(voltage),
        resistors: resistors.map((r) => ({
          ...r,
          resistance: Number(r.resistance),
        })),
        connection,
      });

      setResults(analysis);
      setError('');
    } catch (err) {
      setResults(null);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to analyze this circuit.'
      );
    }
  };

  // Restore default basic circuit configuration.
  const resetCircuit = () => {
    setVoltage(12);
    setConnection('series');

    setResistors([
      { id: 1, name: 'R1', resistance: 100 },
      { id: 2, name: 'R2', resistance: 200 },
    ]);

    clearAnalysis();
    setSelectedExample('');
  };

  return (
    <div className="page-content circuit-builder-page">
      <div className="page-title">
        <div className="eyebrow">ENGINEERING TOOLS / CIRCUIT DESIGN</div>

        <h1>Circuit Builder</h1>

        <p>
          Design DC circuits and analyze their electrical properties using
          multiple analysis techniques.
        </p>
      </div>

      {/* Analysis mode selector */}
      <div className="circuit-mode-selector">
        <button
          className={activeMode === 'basic' ? 'active' : ''}
          onClick={() => setActiveMode('basic')}
        >
          <CircuitBoard size={17} />
          Basic Analysis
        </button>

        <button
          className={activeMode === 'nodal' ? 'active' : ''}
          onClick={() => setActiveMode('nodal')}
        >
          <Activity size={17} />
          Nodal Analysis
        </button>

        <button
          className={activeMode === 'mesh' ? 'active' : ''}
          onClick={() => setActiveMode('mesh')}
        >
          <Activity size={17} />
          Mesh Analysis
        </button>

        <button
          className={activeMode === 'mixed' ? 'active' : ''}
          onClick={() => setActiveMode('mixed')}
        >
          <Activity size={17} />
          Mixed Analysis
        </button>
      </div>

      {/* Render selected analysis workspace */}
      {activeMode === 'nodal' ? (
        <NodalAnalysisPanel />
      ) : activeMode === 'mesh' ? (
        <MeshAnalysisPanel />
      ) : activeMode === 'mixed' ? (
        <MixedAnalysisPanel />
      ) : (
        <>
          <div className="circuit-builder-banner">
            <div className="circuit-builder-banner-icon">
              <CircuitBoard size={24} />
            </div>

            <div>
              <h3>DC Circuit Workspace</h3>
              <p>
                Build and analyze series and parallel resistor networks.
              </p>
            </div>

            <span className={`circuit-builder-status ${circuitStatus}`}>
              <span />
              {circuitStatusLabel}
            </span>
          </div>

          <div className="circuit-builder-layout">
            {/* Left: Circuit configuration */}
            <section className="panel circuit-config-panel">
              <div className="waveform-section-heading">
                <CircuitBoard size={19} />

                <div>
                  <h3>Circuit Configuration</h3>
                  <p>Set your source and resistor values</p>
                </div>
              </div>

              <label className="circuit-field-label">
                Load Example Circuit
              </label>

              <select
                className="circuit-number-input"
                value={selectedExample}
                onChange={(event) => loadExample(event.target.value)}
              >
                <option value="">Choose an example...</option>

                <option value="series_basic">
                  Series Circuit — 2 Resistors
                </option>

                <option value="parallel_basic">
                  Parallel Circuit — 3 Resistors
                </option>

                <option value="series_three">
                  Series Circuit — 3 Resistors
                </option>

                <option value="parallel_equal">
                  Equal Resistors — Parallel Network
                </option>

                <option value="parallel_four">
                  Four Branch — Parallel Network
                </option>

                <option value="series_high_voltage">
                  High Voltage — Series Network
                </option>

                <option value="series_low_voltage">
                  Low Voltage — Series Network
                </option>
              </select>

              <label className="circuit-field-label">
                Supply Voltage (V)
              </label>

              <input
                className="circuit-number-input"
                type="number"
                min="0"
                step="0.1"
                value={voltage}
                onChange={(event) => {
                  setVoltage(
                    event.target.value === ''
                      ? ''
                      : Number(event.target.value)
                  );

                  clearAnalysis();
                  setSelectedExample('');
                }}
              />

              <label className="circuit-field-label">
                Connection Type
              </label>

              <div className="circuit-connection-options">
                <button
                  className={connection === 'series' ? 'selected' : ''}
                  onClick={() => {
                    setConnection('series');
                    clearAnalysis();
                    setSelectedExample('');
                  }}
                >
                  Series
                </button>

                <button
                  className={connection === 'parallel' ? 'selected' : ''}
                  onClick={() => {
                    setConnection('parallel');
                    clearAnalysis();
                    setSelectedExample('');
                  }}
                >
                  Parallel
                </button>
              </div>

              <div className="circuit-resistor-heading">
                <div>
                  <h3>Resistors</h3>
                  <p>{resistors.length} component(s) added</p>
                </div>

                <button
                  className="circuit-add-button"
                  onClick={addResistor}
                >
                  <Plus size={15} />
                  Add resistor
                </button>
              </div>

              {resistors.map((resistor) => (
                <div className="circuit-resistor-row" key={resistor.id}>
                  <div className="circuit-resistor-symbol">
                    <Zap size={17} />
                  </div>

                  <div className="circuit-resistor-input">
                    <label>{resistor.name}</label>

                    <div className="circuit-resistor-editor">
                      <button
                        type="button"
                        className="circuit-value-adjust"
                        onClick={() =>
                          updateResistor(
                            resistor.id,
                            Math.max(0, Number(resistor.resistance || 0) - 10)
                          )
                        }
                        aria-label={`Decrease ${resistor.name} resistance`}
                      >
                        −
                      </button>

                      <input
                        type="number"
                        min="0"
                        step="1"
                        className={
                          resistorValidation.errors[resistor.id]
                            ? 'invalid'
                            : ''
                        }
                        aria-invalid={Boolean(
                          resistorValidation.errors[resistor.id]
                        )}
                        value={resistor.resistance}
                        onChange={(event) =>
                          updateResistor(resistor.id, event.target.value)
                        }
                        placeholder="Resistance in ohms"
                      />

                      <button
                        type="button"
                        className="circuit-value-adjust"
                        onClick={() =>
                          updateResistor(
                            resistor.id,
                            Number(resistor.resistance || 0) + 10
                          )
                        }
                        aria-label={`Increase ${resistor.name} resistance`}
                      >
                        +
                      </button>
                    </div>

                    <div className="circuit-resistor-presets">
                      {[10, 100, 220, 330, 1000, 10000].map((value) => (
                        <button
                          type="button"
                          key={value}
                          className={
                            Number(resistor.resistance) === value
                              ? 'active'
                              : ''
                          }
                          onClick={() => updateResistor(resistor.id, value)}
                        >
                          {value >= 1000 ? `${value / 1000}kΩ` : `${value}Ω`}
                        </button>
                      ))}
                    </div>
                    {resistorValidation.errors[resistor.id] && (
                      <small className="circuit-field-error">
                        {resistorValidation.errors[resistor.id]}
                      </small>
                    )}
                  </div>

                  <span className="circuit-ohm-label">Ω</span>

                  <button
                    className="circuit-remove-button"
                    onClick={() => removeResistor(resistor.id)}
                    aria-label={`Remove ${resistor.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}

              {!resistorValidation.isValid && (
                <div className="circuit-validation-message" role="status">
                  {resistorValidation.message}
                </div>
              )}

              <div className="circuit-preview-card">
                <div className="circuit-preview-header">
                  <Activity size={17} />
                  <span>Live Circuit Summary</span>
                </div>

                <div className="circuit-preview-stats">
                  <div>
                    <span>Total Components</span>
                    <strong>{resistors.length}</strong>
                  </div>

                  <div>
                    <span>Connection</span>
                    <strong>{connection === 'series' ? 'Series' : 'Parallel'}</strong>
                  </div>

                  <div>
                    <span>Equivalent Resistance</span>
                    <strong>
                      {previewResistance !== null
                        ? `${previewResistance.toFixed(2)} Ω`
                        : 'Enter valid values'}
                    </strong>
                  </div>

                  <div>
                    <span>Supply Voltage</span>
                    <strong>{Number(voltage) > 0 ? `${voltage} V` : 'Invalid'}</strong>
                  </div>
                </div>
              </div>

              <div className="circuit-action-buttons">
                <button
                  className="circuit-analyze-button"
                  onClick={handleAnalyze}
                  disabled={!isConfigurationValid}
                >
                  <Play size={16} />
                  Analyze Circuit
                </button>

                <button
                  className="circuit-reset-button"
                  onClick={resetCircuit}
                >
                  <RotateCcw size={15} />
                  Reset
                </button>
              </div>

              {error && (
                <div className="circuit-error" role="alert">
                  <AlertCircle size={17} />
                  {error}
                </div>
              )}
            </section>

            {/* Right: Schematic and analysis results */}
            <div className="circuit-right-column">
              <section className="panel circuit-schematic-panel">
                <div className="waveform-section-heading">
                  <Activity size={19} />

                  <div>
                    <h3>Circuit Schematic</h3>
                    <p>
                      Visual representation of the selected network
                    </p>
                  </div>
                </div>

                <CircuitSchematic
                  voltage={voltage}
                  connection={connection}
                  resistors={resistors}
                  results={results}
                />


                <p className="circuit-schematic-caption">
                  Schematic preview of the selected resistor configuration.
                </p>
              </section>

              <section className="panel circuit-results-panel">
                <div className="waveform-section-heading">
                  <Activity size={19} />

                  <div>
                    <h3>Analysis Results</h3>
                    <p>Calculated electrical parameters</p>
                  </div>
                </div>

                {results ? (
                  <>
                    <div className="circuit-result-grid">
                      <div className="circuit-result-card">
                        <span>Total Resistance</span>
                        <strong>
                          {results.totalResistance.toFixed(3)} Ω
                        </strong>
                      </div>

                      <div className="circuit-result-card">
                        <span>Total Current</span>
                        <strong>
                          {results.totalCurrent.toFixed(4)} A
                        </strong>
                      </div>

                      <div className="circuit-result-card">
                        <span>Total Power</span>
                        <strong>
                          {results.totalPower.toFixed(3)} W
                        </strong>
                      </div>

                      <div className="circuit-result-card">
                        <span>Supply Voltage</span>
                        <strong>
                          {results.supplyVoltage.toFixed(2)} V
                        </strong>
                      </div>
                    </div>

                    <h4 className="circuit-breakdown-title">
                      Resistor Breakdown
                    </h4>

                    {results.resistors.map((r) => (
                      <div
                        className="circuit-breakdown-row"
                        key={r.name}
                      >
                        <strong>{r.name}</strong>
                        <span>{r.voltageDrop.toFixed(3)} V</span>
                        <span>{r.current.toFixed(4)} A</span>
                        <span>{r.power.toFixed(3)} W</span>
                      </div>
                    ))}
                  </>
                ) : (
                  <div className="circuit-empty-results">
                    <CircuitBoard size={32} />

                    <h4>Awaiting analysis</h4>

                    <p>
                      Configure your circuit and select Analyze Circuit to
                      calculate its electrical properties.
                    </p>
                  </div>
                )}
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default CircuitBuilder;
