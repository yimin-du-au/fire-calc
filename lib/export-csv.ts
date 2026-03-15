export function generateCsv(
  rows: Record<string, string | number>[],
  headers?: string[]
): string {
  if (rows.length === 0) return "";

  const keys = headers ?? Object.keys(rows[0]);

  const escape = (val: string | number): string => {
    const str = String(val);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headerLine = keys.map(escape).join(",");
  const dataLines = rows.map((row) =>
    keys.map((k) => escape(row[k] ?? "")).join(",")
  );

  return [headerLine, ...dataLines].join("\n");
}

export interface ReportSection {
  title: string;
  rows: Record<string, string | number>[];
}

export function generateReport(
  reportTitle: string,
  sections: ReportSection[]
): string {
  const escape = (val: string | number): string => {
    const str = String(val);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines: string[] = [
    reportTitle,
    `Generated: ${new Date().toLocaleDateString()}`,
    "",
  ];

  for (const section of sections) {
    if (section.rows.length === 0) continue;
    const keys = Object.keys(section.rows[0]);
    lines.push(`--- ${section.title} ---`);
    lines.push(keys.map(escape).join(","));
    for (const row of section.rows) {
      lines.push(keys.map((k) => escape(row[k] ?? "")).join(","));
    }
    lines.push("");
  }

  return lines.join("\n");
}

export function downloadCsv(csv: string, filename: string): void {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
