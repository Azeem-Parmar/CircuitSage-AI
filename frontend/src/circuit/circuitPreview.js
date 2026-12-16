export function calculatePreviewResistance(resistors, connection) {
  if (!Array.isArray(resistors) || resistors.length === 0) {
    return null;
  }

  const values = resistors.map((resistor) => Number(resistor.resistance));

  if (
    values.some((value) => !Number.isFinite(value) || value <= 0)
  ) {
    return null;
  }

  if (connection === 'series') {
    return values.reduce((total, value) => total + value, 0);
  }

  if (connection === 'parallel') {
    return 1 / values.reduce((total, value) => total + 1 / value, 0);
  }

  return null;
}
