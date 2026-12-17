export function calculateLinearSystemResidual(matrix, vector, solution) {
  if (
    !Array.isArray(matrix) ||
    !Array.isArray(vector) ||
    !Array.isArray(solution)
  ) {
    throw new Error('Matrix, vector and solution must be arrays.');
  }

  const n = vector.length;

  if (
    n === 0 ||
    matrix.length !== n ||
    solution.length !== n
  ) {
    throw new Error('Matrix, vector and solution dimensions must match.');
  }

  if (!vector.every(Number.isFinite) || !solution.every(Number.isFinite)) {
    throw new Error('Vector and solution must contain finite values.');
  }

  if (
    !matrix.every(
      row =>
        Array.isArray(row) &&
        row.length === n &&
        row.every(Number.isFinite)
    )
  ) {
    throw new Error('Matrix must be square and contain finite values.');
  }

  let absoluteResidual = 0;
  let relativeResidual = 0;

  for (let i = 0; i < n; i++) {
    const products = [];
    let productScale = 0;

    for (let j = 0; j < n; j++) {
      const product = matrix[i][j] * solution[j];

      if (!Number.isFinite(product)) {
        throw new Error('Residual calculation exceeded numeric range.');
      }

      products.push(product);
      productScale = Math.max(productScale, Math.abs(product));
    }

    const scale = Math.max(productScale, Math.abs(vector[i]));

    if (scale === 0) {
      continue;
    }

    let scaledSum = 0;
    let scaledMagnitude = 0;

    for (const product of products) {
      const scaledProduct = product / scale;
      scaledSum += scaledProduct;
      scaledMagnitude += Math.abs(scaledProduct);
    }

    const scaledVector = vector[i] / scale;
    const scaledError = Math.abs(scaledSum - scaledVector);
    const denominator = scaledMagnitude + Math.abs(scaledVector);

    relativeResidual = Math.max(
      relativeResidual,
      denominator === 0 ? 0 : scaledError / denominator
    );

    const rowAbsoluteResidual = scaledError * scale;

    absoluteResidual = Math.max(
      absoluteResidual,
      Number.isFinite(rowAbsoluteResidual)
        ? rowAbsoluteResidual
        : Number.MAX_VALUE
    );
  }

  return {
    absoluteResidual,
    relativeResidual
  };
}
