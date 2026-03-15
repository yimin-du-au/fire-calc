import { describe, it, expect } from "vitest";
import { generateCsv } from "./export-csv";

describe("generateCsv", () => {
  it("generates CSV with headers from object keys", () => {
    const rows = [
      { year: 1, savings: 100000 },
      { year: 2, savings: 120000 },
    ];
    const csv = generateCsv(rows);
    expect(csv).toBe("year,savings\n1,100000\n2,120000");
  });

  it("uses custom headers when provided", () => {
    const rows = [{ a: 1, b: 2, c: 3 }];
    const csv = generateCsv(rows, ["a", "c"]);
    expect(csv).toBe("a,c\n1,3");
  });

  it("escapes values with commas", () => {
    const rows = [{ name: "hello, world", value: 42 }];
    const csv = generateCsv(rows);
    expect(csv).toBe('name,value\n"hello, world",42');
  });

  it("escapes values with quotes", () => {
    const rows = [{ name: 'say "hi"', value: 1 }];
    const csv = generateCsv(rows);
    expect(csv).toBe('name,value\n"say ""hi""",1');
  });

  it("handles empty rows array", () => {
    expect(generateCsv([])).toBe("");
  });

  it("handles missing keys gracefully", () => {
    const rows = [{ a: 1 }, { a: 2, b: 3 }];
    const csv = generateCsv(rows, ["a", "b"]);
    expect(csv).toBe("a,b\n1,\n2,3");
  });
});
