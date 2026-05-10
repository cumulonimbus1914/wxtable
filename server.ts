import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import { scrapeWeatherData, IMD_OBSERVATIONS_URL } from "./server/services/weatherScraper.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Endpoints
  app.get("/api/weather-data", async (req, res) => {
    try {
      const tableRows = await scrapeWeatherData();
      res.json({ 
        success: true, 
        data: tableRows,
        source: IMD_OBSERVATIONS_URL 
      });
    } catch (error: any) {
      console.error("Scraping error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.get("/api/capture", async (req, res) => {
    res.status(501).json({ error: "Screenshot capture requires browser binaries. Using high-fidelity table reconstruction instead." });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Failed to start server:", err);
});
