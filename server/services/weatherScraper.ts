import * as cheerio from "cheerio";
import axios from "axios";

export const IMD_OBSERVATIONS_URL = "https://www.imdnagpur.gov.in/pages/observations.php";

export const scrapeWeatherData = async () => {
  const response = await axios.get(IMD_OBSERVATIONS_URL, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
  });
  const $ = cheerio.load(response.data);
  
  // Target the specific outer table
  const outerTable = $('table[cellpadding="0"][cellspacing="0"][width="97%"][border="0"]').filter((i, el) => {
    return $(el).text().includes("Vidarbha Region (Maharashtra)");
  });

  if (outerTable.length === 0) {
    throw new Error("Vidarbha Region outer table not found.");
  }

  // The actual data table is nested inside the 3rd row of the outer table
  const dataTable = outerTable.find('table[width="100%"][border="1"]');
  
  if (dataTable.length === 0) {
    throw new Error("Nested data table not found.");
  }

  let tableRows: any[] = [];
  
  dataTable.find('tr').each((ri, row) => {
    const rowData: any[] = [];
    $(row).find('td').each((ci, col) => {
      const $col = $(col);
      rowData.push({
        text: $col.text().trim(),
        colspan: $col.attr('colspan') || 1,
        rowspan: $col.attr('rowspan') || 1,
        bgcolor: $col.attr('bgcolor') || $(row).attr('bgcolor') || "",
        align: $col.attr('align') || "left"
      });
    });
    if (rowData.length > 0) {
      tableRows.push(rowData);
    }
  });

  return tableRows;
};
