import { TableCell, SortField, SortOrder, ProcessedData, WeatherData, WeatherParam, ViewMode } from "../types/weather";
import { FIELD_TO_INDEX, COLUMN_GROUPS, BASE_COL_WIDTHS } from "../constants/weather";

export const cleanNumericText = (text: string): number => {
  const cleaned = (text || "").replace(/[^\d.-]/g, '');
  const num = parseFloat(cleaned);
  return isNaN(num) ? -999 : num;
};

export const getSortValue = (row: TableCell[], field: SortField) => {
  const index = FIELD_TO_INDEX[field];
  const cell = row[index];
  if (!cell) return field === 'city' ? "" : -999;
  const text = cell.text || "";
  if (field === 'city') return text.toLowerCase();
  return cleanNumericText(text);
};

export const processWeatherData = (
  data: WeatherData | null,
  sortField: SortField,
  sortOrder: SortOrder,
  rowCount: number,
  selectedParams: WeatherParam[],
  viewMode: ViewMode
): ProcessedData | null => {
  if (!data) return null;

  const originalHeaderRows = data.rows.slice(0, 3);
  const originalDataRows = data.rows.slice(3);

  // 1. Sort based on full data rows first
  const sorted = [...originalDataRows].sort((a, b) => {
    const valA = getSortValue(a, sortField);
    const valB = getSortValue(b, sortField);

    if (valA === valB) return 0;
    const factor = sortOrder === 'asc' ? 1 : -1;
    return valA < valB ? -1 * factor : 1 * factor;
  });

  const limited = sorted.slice(0, rowCount);

  if (viewMode === 'default') {
    const colWidths = [120, 88, 80, 88, 88, 80, 88, 90, 90, 90, 90];
    const totalWidth = colWidths.reduce((sum, w) => sum + w, 0);
    return {
      headerRows: originalHeaderRows,
      dataRows: limited,
      totalWidth,
      colWidths
    };
  }

  // Selective Mode
  const includeIndices = [0]; 
  if (selectedParams.includes('max')) includeIndices.push(...COLUMN_GROUPS.max);
  if (selectedParams.includes('min')) includeIndices.push(...COLUMN_GROUPS.min);
  if (selectedParams.includes('rh')) includeIndices.push(...COLUMN_GROUPS.rh);
  if (selectedParams.includes('rain0830')) includeIndices.push(...COLUMN_GROUPS.rain0830);
  if (selectedParams.includes('rain1730')) includeIndices.push(...COLUMN_GROUPS.rain1730);

  includeIndices.sort((a, b) => a - b);

  const filteredDataRows = limited.map(row => includeIndices.map(idx => row[idx]));

  const headerRows: TableCell[][] = [[], [], []];

  const getOrigCell = (rIdx: number, cIdx: number, fallbackText: string) => {
    const cell = originalHeaderRows[rIdx]?.[cIdx];
    return cell ? { ...cell } : { text: fallbackText, colspan: 1, rowspan: 1, bgcolor: "", align: "center" as const };
  };

  // ROW 0
  headerRows[0].push(getOrigCell(0, 0, "City")); // City
  
  let tempColspan = 0;
  if (selectedParams.includes('max')) tempColspan += 3;
  if (selectedParams.includes('min')) tempColspan += 3;
  if (tempColspan > 0) {
    const tempCell = getOrigCell(0, 1, "Temperature (°C)");
    tempCell.colspan = tempColspan;
    headerRows[0].push(tempCell);
  }

  let rhColspan = 0;
  if (selectedParams.includes('rh')) rhColspan += 2;
  if (rhColspan > 0) {
    const rhCell = getOrigCell(0, 2, "Relative Humidity (%)");
    rhCell.colspan = rhColspan;
    headerRows[0].push(rhCell);
  }

  let rainColspan = 0;
  if (selectedParams.includes('rain0830')) rainColspan += 1;
  if (selectedParams.includes('rain1730')) rainColspan += 1;
  if (rainColspan > 0) {
    const rainCell = getOrigCell(0, 3, "Rainfall (mm)");
    rainCell.colspan = rainColspan;
    headerRows[0].push(rainCell);
  }

  // ROW 1
  if (selectedParams.includes('max')) {
    headerRows[1].push(getOrigCell(1, 0, "Maximum"));
    headerRows[1].push(getOrigCell(1, 1, "24 Hrs Change"));
    headerRows[1].push(getOrigCell(1, 2, "Departure"));
  }
  if (selectedParams.includes('min')) {
    headerRows[1].push(getOrigCell(1, 3, "Minimum"));
    headerRows[1].push(getOrigCell(1, 4, "24 Hrs Change"));
    headerRows[1].push(getOrigCell(1, 5, "Departure"));
  }
  if (selectedParams.includes('rh')) {
    headerRows[1].push(getOrigCell(1, 6, "at 0830 hrs IST"));
    headerRows[1].push(getOrigCell(1, 7, "at 1730 hrs IST"));
  }
  if (selectedParams.includes('rain0830')) {
    headerRows[1].push(getOrigCell(1, 8, "upto 0830 hrs IST"));
  }
  if (selectedParams.includes('rain1730')) {
    headerRows[1].push(getOrigCell(1, 9, "upto 1730 hrs IST"));
  }

  // ROW 2 (Observed On text)
  let obs1Colspan = 0;
  if (selectedParams.includes('max')) obs1Colspan += 3;

  let obs2Colspan = 0;
  if (selectedParams.includes('min')) obs2Colspan += 3;
  if (selectedParams.includes('rh')) obs2Colspan += 2;
  if (selectedParams.includes('rain0830')) obs2Colspan += 1;
  if (selectedParams.includes('rain1730')) obs2Colspan += 1;

  if (obs1Colspan > 0) {
    const obsCell1 = getOrigCell(2, 0, "Observed On");
    obsCell1.colspan = obs1Colspan;
    headerRows[2].push(obsCell1);
  }
  if (obs2Colspan > 0) {
    const obsCell2 = getOrigCell(2, 1, "Observed On");
    obsCell2.colspan = obs2Colspan;
    headerRows[2].push(obsCell2);
  }

  const colWidths = includeIndices.map(idx => BASE_COL_WIDTHS[idx] || 85);
  const totalWidth = colWidths.reduce((sum, w) => sum + w, 0);

  return {
    headerRows,
    dataRows: filteredDataRows,
    totalWidth,
    colWidths
  };
};

export const generateTsvReport = (processedData: ProcessedData | null): string => {
  if (!processedData) return "";
  const rowCount = processedData.dataRows.length;
  if (rowCount === 0) return "No data available.";
  
  // Try to create headers
  let tsv = "";
  
  // Convert header rows
  processedData.headerRows.forEach(row => {
    // For TSV, we might just output the text of each cell, ignoring colspans (or duplicating).
    // The simplest way that maps identically to the UI columns is exactly what we have on data rows.
    // However, headers have colspans, so an accurate TSV from headers is complex.
    // It is simpler to just generate string representation.
    const text = row.map(cell => {
      let val = (cell.text || "").replace(/\t/g, ' ').replace(/\n/g, ' ');
      if (cell.colspan && typeof cell.colspan === 'number' && cell.colspan > 1) {
        val += "\t".repeat(cell.colspan - 1);
      }
      return val;
    }).join("\t");
    tsv += text + "\n";
  });

  // Convert data rows
  processedData.dataRows.forEach(row => {
    const text = row.map(cell => (cell.text || "").replace(/\t/g, ' ').replace(/\n/g, ' ')).join("\t");
    tsv += text + "\n";
  });

  return tsv;
};

export const generateMarkdownReport = (processedData: ProcessedData | null): string => {
  if (!processedData) return "";
  
  // Get columns from data rows
  const rowCount = processedData.dataRows.length;
  if (rowCount === 0) return "No data available.";

  const headerText = processedData.headerRows[2].map(c => c.text);
  // Row 2 headers might be missing some (e.g. Station has rowspan 3 so it's only in row 0)
  // Let's just use the first row of data to infer columns
  const firstRow = processedData.dataRows[0];
  
  let md = `*Vidarbha Weather Report*\n` + "```\n";
  
  processedData.dataRows.forEach((row, i) => {
    const text = row.map((cell, j) => {
      const val = (cell.text || "-").padEnd(10);
      return val;
    }).join(" | ");
    md += text + "\n";
  });

  md += "```\n";
  return md;
};

export const formatLogTime = () => {
  return new Date().toLocaleTimeString('en-GB', { hour12: false });
};
