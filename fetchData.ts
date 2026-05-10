import fetch from 'node-fetch';
import * as cheerio from 'cheerio';

async function main() {
  const IMD_URL = "https://www.imdnagpur.gov.in/pages/observations.php";
  const response = await fetch(IMD_URL);
  const html = await response.text();
  const $ = cheerio.load(html);
  
  const rows: any[] = [];
  $('table tbody tr').each((i, row) => {
    const cells: any[] = [];
    $(row).find('td, th').each((j, cell) => {
        const text = $(cell).text().trim().replace(/\s+/g, ' ');
        const colspan = parseInt($(cell).attr('colspan') || '1', 10);
        const rowspan = parseInt($(cell).attr('rowspan') || '1', 10);
        cells.push({ text, colspan, rowspan });
    });
    if (cells.length > 0) rows.push(cells);
  });
  console.log(JSON.stringify(rows.slice(0, 4), null, 2));
}

main().catch(e => console.error(e));
