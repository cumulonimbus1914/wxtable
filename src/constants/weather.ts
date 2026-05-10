import { ExportFormat, SortField, SortOrder, WeatherParam, ViewMode } from "../types/weather";

export const WEATHER_API_URL = "/api/weather-data";
export const IMD_URL = "https://www.imdnagpur.gov.in/pages/observations.php";

export const DEFAULT_SETTINGS = {
  EXPORT_FORMAT: 'jpeg' as ExportFormat,
  SORT_FIELD: 'city' as SortField,
  SORT_ORDER: 'asc' as SortOrder,
  ROW_COUNT: 20,
  ZOOM_LEVEL: 1,
  SELECTED_PARAMS: ['max', 'min', 'rh', 'rain0830', 'rain1730'] as WeatherParam[],
  VIEW_MODE: 'default' as ViewMode,
};

export const FIELD_TO_INDEX: Record<SortField, number> = {
  city: 0,
  max: 1,
  min: 4,
  rh1: 7,
  rh2: 8,
  rain0830: 9,
  rain1730: 10,
};

export const COLUMN_GROUPS: Record<WeatherParam, number[]> = {
  max: [1, 2, 3],
  min: [4, 5, 6],
  rh: [7, 8],
  rain0830: [9],
  rain1730: [10],
};

export const BASE_COL_WIDTHS: Record<number, number> = {
  0: 120, // City
  1: 88,  // Max
  2: 80,  // Max 24h
  3: 88,  // Max Dep
  4: 88,  // Min
  5: 80,  // Min 24h
  6: 88,  // Min Dep
  7: 90,  // RH1
  8: 90,  // RH2
  9: 90,  // Rain 0830
  10: 90, // Rain 1730
};
export const EXPORT_OPTIONS = {
  PNG: {
    backgroundColor: "#ffffff",
    pixelRatio: 3,
    cacheBust: true,
  },
  JPEG: {
    backgroundColor: "#ffffff",
    pixelRatio: 3,
    cacheBust: true,
    quality: 0.95,
  },
};
