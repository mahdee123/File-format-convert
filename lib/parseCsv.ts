import Papa from "papaparse";

export type RawRow = Record<string, string>;

export function parseCsv(content: string): RawRow[] {
  const result = Papa.parse<RawRow>(content, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim(),
    transform: (value) => value.trim(),
  });

  if (result.errors.length > 0) {
    const [firstError] = result.errors;
    throw new Error(`CSV parse error: ${firstError.message} at row ${firstError.row}`);
  }

  return result.data.filter((row) => Object.values(row).some((value) => value !== ""));
}
