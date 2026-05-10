export interface TableCell {
  text: string;
  colspan: string | number;
  rowspan: string | number;
  bgcolor: string;
  align: string;
}

export interface WeatherData {
  rows: TableCell[][];
}

export type ExportFormat = 'png' | 'jpeg' | 'markdown' | 'tsv';
export type SortField = 'city' | 'max' | 'min' | 'rh1' | 'rh2' | 'rain0830' | 'rain1730';
export type SortOrder = 'asc' | 'desc';
export type WeatherParam = 'max' | 'min' | 'rh' | 'rain0830' | 'rain1730';
export type ViewMode = 'default' | 'selective';

export interface ProcessedData {
  headerRows: TableCell[][];
  dataRows: TableCell[][];
  totalWidth: number;
  colWidths: number[];
}
