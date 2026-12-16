export function validateResistors(resistors) {
  if (!Array.isArray(resistors) || resistors.length === 0) {
    return {
      isValid: false,
      errors: {},
      message: 'Add at least one resistor to continue.',
    };
  }

  const errors = {};

  resistors.forEach((resistor) => {
    const value = Number(resistor.resistance);

    if (
      resistor.resistance === '' ||
      !Number.isFinite(value) ||
      value <= 0
    ) {
      errors[resistor.id] = 'Resistance must be greater than 0 Ω.';
    }
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    message:
      Object.keys(errors).length > 0
        ? 'Fix the invalid resistor values before analysis.'
        : '',
  };
}
