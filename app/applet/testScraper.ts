import { scrapeWeatherData } from './server/services/weatherScraper.js';

async function main() {
  const rows = await scrapeWeatherData();
  console.log(JSON.stringify(rows.slice(0, 5), null, 2));
}

main().catch(console.error);
