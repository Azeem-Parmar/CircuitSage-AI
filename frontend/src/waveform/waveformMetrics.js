const WAVEFORM_TYPES = ['sine', 'square', 'triangle', 'sawtooth'];

export function calculateWaveformMetrics({
  type = 'sine',
  amplitude = 5,
  frequency = 50,
  offset = 0
}) {
  if (!WAVEFORM_TYPES.includes(type)) {
    throw new Error('Unsupported waveform type');
  }

  if (!Number.isFinite(amplitude) || amplitude < 0) {
    throw new Error('Amplitude must be a non-negative number');
  }

  if (!Number.isFinite(frequency) || frequency <= 0) {
    throw new Error('Frequency must be greater than zero');
  }

  if (!Number.isFinite(offset)) {
    throw new Error('DC offset must be a finite number');
  }

  let acRms;

  switch (type) {
    case 'sine':
      acRms = amplitude / Math.sqrt(2);
      break;

    case 'square':
      acRms = amplitude;
      break;

    case 'triangle':
    case 'sawtooth':
      acRms = amplitude / Math.sqrt(3);
      break;

    default:
      throw new Error('Unsupported waveform type');
  }

  return {
    maxVoltage: offset + amplitude,
    minVoltage: offset - amplitude,
    peakToPeakVoltage: 2 * amplitude,
    rmsVoltage: Math.sqrt(acRms ** 2 + offset ** 2),
    averageVoltage: offset,
    angularFrequency: 2 * Math.PI * frequency,
    period: 1 / frequency
  };
}
