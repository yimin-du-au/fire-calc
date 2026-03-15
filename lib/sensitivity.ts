export interface VariableConfig {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  format?: (value: number) => string;
}

export interface SensitivityMatrix {
  rowVar: VariableConfig;
  colVar: VariableConfig;
  rowValues: number[];
  colValues: number[];
  /** values[rowIndex][colIndex] */
  values: number[][];
}

/**
 * Generate a 2D sensitivity matrix by sweeping two variables across ranges
 * and computing a result for each combination.
 *
 * @param baseInputs - The base set of inputs (any object with numeric fields)
 * @param rowVar - Config for the variable swept along rows
 * @param colVar - Config for the variable swept along columns
 * @param calcFn - Function that takes inputs and returns the metric to display
 */
export function generateSensitivityMatrix<T>(
  baseInputs: T,
  rowVar: VariableConfig,
  colVar: VariableConfig,
  calcFn: (inputs: T) => number
): SensitivityMatrix {
  const rowValues = generateRange(rowVar.min, rowVar.max, rowVar.step);
  const colValues = generateRange(colVar.min, colVar.max, colVar.step);

  const values: number[][] = rowValues.map((rowVal) =>
    colValues.map((colVal) => {
      const inputs = {
        ...baseInputs,
        [rowVar.key]: rowVal,
        [colVar.key]: colVal,
      };
      return calcFn(inputs);
    })
  );

  return { rowVar, colVar, rowValues, colValues, values };
}

function generateRange(min: number, max: number, step: number): number[] {
  const values: number[] = [];
  // Use epsilon to handle floating point comparison
  for (let v = min; v <= max + step * 0.001; v += step) {
    values.push(Number(v.toPrecision(10)));
  }
  return values;
}
