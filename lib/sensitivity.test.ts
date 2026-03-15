import { describe, it, expect } from "vitest";
import { generateSensitivityMatrix, VariableConfig } from "./sensitivity";

describe("generateSensitivityMatrix", () => {
  it("generates correct dimensions", () => {
    const base = { x: 5, y: 10 };
    const rowVar: VariableConfig = {
      key: "x",
      label: "X",
      min: 1,
      max: 3,
      step: 1,
    };
    const colVar: VariableConfig = {
      key: "y",
      label: "Y",
      min: 10,
      max: 20,
      step: 5,
    };
    const result = generateSensitivityMatrix(
      base,
      rowVar,
      colVar,
      (inputs) => inputs.x + inputs.y
    );

    expect(result.rowValues).toEqual([1, 2, 3]);
    expect(result.colValues).toEqual([10, 15, 20]);
    expect(result.values).toHaveLength(3);
    expect(result.values[0]).toHaveLength(3);
  });

  it("computes correct values for addition", () => {
    const base = { a: 0, b: 0 };
    const rowVar: VariableConfig = {
      key: "a",
      label: "A",
      min: 1,
      max: 2,
      step: 1,
    };
    const colVar: VariableConfig = {
      key: "b",
      label: "B",
      min: 10,
      max: 20,
      step: 10,
    };
    const result = generateSensitivityMatrix(
      base,
      rowVar,
      colVar,
      (inputs) => inputs.a * inputs.b
    );

    // row 0 (a=1): 1*10=10, 1*20=20
    // row 1 (a=2): 2*10=20, 2*20=40
    expect(result.values[0]).toEqual([10, 20]);
    expect(result.values[1]).toEqual([20, 40]);
  });

  it("preserves base inputs for non-swept keys", () => {
    const base = { x: 100, y: 0, z: 42 };
    const rowVar: VariableConfig = {
      key: "x",
      label: "X",
      min: 1,
      max: 1,
      step: 1,
    };
    const colVar: VariableConfig = {
      key: "y",
      label: "Y",
      min: 2,
      max: 2,
      step: 1,
    };
    const result = generateSensitivityMatrix(
      base,
      rowVar,
      colVar,
      (inputs) => inputs.x + inputs.y + inputs.z
    );

    expect(result.values[0][0]).toBe(1 + 2 + 42);
  });

  it("handles decimal step values", () => {
    const base = { rate: 0.04 };
    const rowVar: VariableConfig = {
      key: "rate",
      label: "Rate",
      min: 0.03,
      max: 0.05,
      step: 0.01,
    };
    const colVar: VariableConfig = {
      key: "rate",
      label: "Rate",
      min: 0.03,
      max: 0.03,
      step: 0.01,
    };
    const result = generateSensitivityMatrix(
      base,
      rowVar,
      colVar,
      (inputs) => inputs.rate
    );

    expect(result.rowValues).toHaveLength(3);
    expect(result.rowValues[0]).toBeCloseTo(0.03, 10);
    expect(result.rowValues[1]).toBeCloseTo(0.04, 10);
    expect(result.rowValues[2]).toBeCloseTo(0.05, 10);
  });

  it("works with FIRE-like calculation", () => {
    const base = {
      annualSpending: 40000,
      withdrawalRate: 0.04,
      expectedReturn: 0.07,
    };
    const rowVar: VariableConfig = {
      key: "withdrawalRate",
      label: "WR",
      min: 0.03,
      max: 0.05,
      step: 0.01,
    };
    const colVar: VariableConfig = {
      key: "annualSpending",
      label: "Spending",
      min: 30000,
      max: 50000,
      step: 10000,
    };
    const result = generateSensitivityMatrix(base, rowVar, colVar, (inputs) =>
      inputs.withdrawalRate > 0
        ? inputs.annualSpending / inputs.withdrawalRate
        : Infinity
    );

    // WR=0.03, spending=30000 => 1,000,000
    expect(result.values[0][0]).toBe(1000000);
    // WR=0.04, spending=40000 => 1,000,000
    expect(result.values[1][1]).toBe(1000000);
    // WR=0.05, spending=50000 => 1,000,000
    expect(result.values[2][2]).toBe(1000000);
    // WR=0.03, spending=50000 => 1,666,667
    expect(result.values[0][2]).toBeCloseTo(1666666.67, 0);
  });

  it("single cell matrix", () => {
    const base = { x: 0 };
    const v: VariableConfig = { key: "x", label: "X", min: 5, max: 5, step: 1 };
    const result = generateSensitivityMatrix(base, v, v, (inputs) => inputs.x);
    expect(result.rowValues).toEqual([5]);
    expect(result.colValues).toEqual([5]);
    expect(result.values).toEqual([[5]]);
  });
});
