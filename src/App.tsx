import { useState, useEffect, useRef, useCallback } from "react";
import { 
  Share2, 
  Download, 
  ExternalLink, 
  RefreshCw, 
  Menu,
  Moon,
  Sun,
  ZoomIn,
  ZoomOut,
  Minimize2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { toPng, toJpeg } from "html-to-image";

// Modular Imports
import { ExportFormat, SortField, SortOrder, WeatherParam, ViewMode } from "./types/weather";
import { IMD_URL, DEFAULT_SETTINGS } from "./constants/weather";
import { formatLogTime } from "./utils/weatherUtils";
import { useWeather } from "./hooks/useWeather";
import { captureTable, downloadImage, shareWhatsApp } from "./services/exportService";
import { Sidebar } from "./components/Sidebar";
import { WeatherTable } from "./components/WeatherTable";
import { ExportTable } from "./components/ExportTable";

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return true; // Default dark
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(prev => !prev);
  
  // Settings State
  const [exportFormat, setExportFormat] = useState<ExportFormat>(DEFAULT_SETTINGS.EXPORT_FORMAT);
  const [sortField, setSortField] = useState<SortField>(DEFAULT_SETTINGS.SORT_FIELD);
  const [sortOrder, setSortOrder] = useState<SortOrder>(DEFAULT_SETTINGS.SORT_ORDER);
  const [rowCount, setRowCount] = useState<number>(DEFAULT_SETTINGS.ROW_COUNT);
  const [selectedParams, setSelectedParams] = useState<WeatherParam[]>(DEFAULT_SETTINGS.SELECTED_PARAMS);
  const [viewMode, setViewMode] = useState<ViewMode>(DEFAULT_SETTINGS.VIEW_MODE);
  const [uiPreviewUrl, setUiPreviewUrl] = useState<string | null>(null);
  const [scale, setScale] = useState(1);

  const [logs, setLogs] = useState<string[]>([
    "Initializing RMC Nagpur OBS...",
    "System ready."
  ]);

  const addLog = useCallback((msg: string) => {
    const time = formatLogTime();
    setLogs(prev => [`[${time}] ${msg}`, ...prev.slice(0, 5)]);
  }, []);

  // Custom Hook for Weather Data
  const { 
    data, 
    processedData, 
    loading, 
    error,
    fetchData, 
    initialRowCount 
  } = useWeather(sortField, sortOrder, rowCount, selectedParams, viewMode, addLog);

  const hiddenTableRef = useRef<HTMLDivElement>(null);
  const hasSyncedRowCount = useRef(false);

  // Safeguard: Reset sort field if display column is hidden
  useEffect(() => {
    if (viewMode === 'selective' && sortField !== 'city' && !['rh1', 'rh2'].includes(sortField)) {
       let isIncluded = false;
       if (sortField.startsWith('max') && selectedParams.includes('max')) isIncluded = true;
       if (sortField.startsWith('min') && selectedParams.includes('min')) isIncluded = true;
       if (sortField.startsWith('rain') && (selectedParams.includes('rain0830') || selectedParams.includes('rain1730'))) {
         if (sortField === 'rain0830' && selectedParams.includes('rain0830')) isIncluded = true;
         if (sortField === 'rain1730' && selectedParams.includes('rain1730')) isIncluded = true;
       }
       if (sortField.startsWith('rh') && selectedParams.includes('rh')) isIncluded = true;

       if (!isIncluded && sortField !== 'city') {
         setSortField('city');
       }
    }
  }, [selectedParams, sortField, viewMode]);

  // Sync initial row count once when data arrives
  useEffect(() => {
    if (data && initialRowCount > 0 && !hasSyncedRowCount.current) {
      setRowCount(initialRowCount);
      hasSyncedRowCount.current = true;
    }
    if (!data) {
      hasSyncedRowCount.current = false;
    }
  }, [data, initialRowCount]);

  // Generate UI Preview Image
  useEffect(() => {
    let active = true;
    const generatePreview = async () => {
      if (!hiddenTableRef.current || !processedData || !active) return;
      try {
        const preview = await toJpeg(hiddenTableRef.current, {
          pixelRatio: 1.5, // Increased quality
          quality: 0.9,
          cacheBust: true,
          skipFonts: true, // Prevents CORS errors with Google Fonts
          style: { fontFamily: "Verdana, Geneva, sans-serif" },
          filter: (node: Node) => {
            // Skip any styles or links that might cause CORS issues
            if (node instanceof HTMLElement && (node.tagName === 'STYLE' || node.tagName === 'LINK')) {
              return false;
            }
            return true;
          }
        });
        if (active) setUiPreviewUrl(preview);
      } catch (err) {
        console.warn("Preview generation failed", err);
      }
    };
    
    if (processedData) {
      const timer = setTimeout(generatePreview, 500); 
      return () => {
        active = false;
        clearTimeout(timer);
      };
    }
  }, [processedData]);

  const resetSettings = () => {
    setExportFormat(DEFAULT_SETTINGS.EXPORT_FORMAT);
    setSortField(DEFAULT_SETTINGS.SORT_FIELD);
    setSortOrder(DEFAULT_SETTINGS.SORT_ORDER);
    setRowCount(initialRowCount || DEFAULT_SETTINGS.ROW_COUNT);
    setSelectedParams(DEFAULT_SETTINGS.SELECTED_PARAMS);
    setViewMode(DEFAULT_SETTINGS.VIEW_MODE);
    addLog("Settings reset to default.");
  };

  const handleCaptureAction = async (action: 'download' | 'share') => {
    setIsCapturing(true);
    const result = await captureTable(hiddenTableRef.current, exportFormat, processedData, addLog);
    
    if (result) {
      if (action === 'download') {
        downloadImage(result.content, exportFormat, addLog, result.type === 'text');
      } else if (action === 'share') {
        await shareWhatsApp(result, exportFormat, addLog);
      }
    }
    setIsCapturing(false);
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-slate-100 dark:bg-[#0f172a] text-slate-900 dark:text-[#f8fafc] overflow-hidden font-sans transition-colors duration-300">
      
      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-white dark:bg-[#0f172a] border-b border-slate-200 dark:border-[#334155] z-50 shadow-sm">
        <h1 className="text-lg font-bold text-blue-600 dark:text-[#3b82f6]">WxTable</h1>
        <div className="flex items-center gap-3">
          <button onClick={toggleTheme} className="p-2 text-slate-500 dark:text-[#cbd5e1] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 text-slate-500 dark:text-[#cbd5e1] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
            <Menu size={24} />
          </button>
        </div>
      </div>

      <Sidebar 
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        exportFormat={exportFormat}
        setExportFormat={setExportFormat}
        sortField={sortField}
        setSortField={setSortField}
        sortOrder={sortOrder}
        setSortOrder={setSortOrder}
        rowCount={rowCount}
        setRowCount={setRowCount}
        maxRowCount={data?.rows.length ? data.rows.length - 3 : 20}
        viewMode={viewMode}
        setViewMode={setViewMode}
        selectedParams={selectedParams}
        setSelectedParams={setSelectedParams}
        resetSettings={resetSettings}
        logs={logs}
      />

      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top bar for desktop to open settings */}
        <div className="hidden md:flex items-center justify-between p-4 bg-white dark:bg-[#0f172a] border-b border-slate-200 dark:border-[#334155] z-30 shadow-sm transition-colors">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-blue-600 dark:text-[#3b82f6]">WxTable</h1>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={toggleTheme} 
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              {isDarkMode ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} className="text-indigo-500" />}
              {isDarkMode ? 'Light' : 'Dark'}
            </button>
            <button 
              onClick={() => setSidebarOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-bold transition-all shadow-md active:scale-95"
            >
              <Menu size={18} />
              Settings
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto w-full p-4 md:p-8 flex flex-col items-center bg-slate-50 dark:bg-[#111827] transition-colors duration-300">
          <div className="w-full max-w-5xl flex flex-col items-center">
            <AnimatePresence mode="wait">
              {loading && !data ? (
                <motion.div 
                  key="loader"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="flex-1 flex flex-col items-center justify-center gap-4 py-20"
                >
                  <RefreshCw size={48} className="animate-spin text-blue-500" />
                  <p className="text-slate-500 dark:text-[#94a3b8] font-bold tracking-widest text-xs uppercase animate-pulse">Syncing IMD Observations...</p>
                </motion.div>
              ) : error && !data ? (
                <motion.div 
                  key="error"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="flex-1 flex flex-col items-center justify-center gap-4 py-20 text-center"
                >
                  <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-6 rounded-2xl border border-red-200 dark:border-red-900/50">
                    <p className="font-bold text-lg mb-2">Failed to load data</p>
                    <p className="text-sm mb-4">{error}</p>
                    <button 
                      onClick={fetchData}
                      className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl text-sm font-bold transition-all mx-auto"
                    >
                      <RefreshCw size={18} />
                      Retry
                    </button>
                  </div>
                </motion.div>
              ) : data && processedData && (
                <motion.div
                  key="content"
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="w-full flex flex-col items-center gap-6"
                >
                  {/* Responsive Preview Image Container */}
                  <div className="w-full flex flex-col gap-3 items-center">
                    <div className="w-full bg-white border border-slate-200 shadow-sm relative overflow-hidden rounded-xl flex flex-col items-center">
                      <AnimatePresence>
                        {uiPreviewUrl && (
                          <motion.div 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="absolute top-4 right-4 z-10 flex gap-2"
                          >
                            <button 
                              onClick={() => setScale(prev => Math.min(prev + 0.5, 3))}
                              className="p-2 bg-white/80 backdrop-blur border border-slate-200 rounded-lg shadow-sm hover:bg-white transition-colors text-slate-700"
                              title="Zoom In"
                            >
                              <ZoomIn size={18} />
                            </button>
                            <button 
                              onClick={() => setScale(prev => Math.max(prev - 0.5, 1))}
                              className="p-2 bg-white/80 backdrop-blur border border-slate-200 rounded-lg shadow-sm hover:bg-white transition-colors text-slate-700"
                              title="Zoom Out"
                            >
                              <ZoomOut size={18} />
                            </button>
                            {scale > 1 && (
                              <button 
                                onClick={() => setScale(1)}
                                className="p-2 bg-white/80 backdrop-blur border border-slate-200 rounded-lg shadow-sm hover:bg-white transition-colors text-slate-700"
                                title="Reset Zoom"
                              >
                                <Minimize2 size={18} />
                              </button>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div className="w-full flex items-center justify-center p-0 h-auto min-h-[100px] bg-slate-50">
                        {uiPreviewUrl ? (
                          <div className="w-full h-full overflow-hidden flex justify-center items-center relative">
                            <motion.img 
                              src={uiPreviewUrl} 
                              alt="Weather Table Preview"
                              className="w-full h-auto object-contain cursor-move touch-none"
                              referrerPolicy="no-referrer"
                              animate={{ scale }}
                              drag={scale > 1}
                              dragConstraints={{ 
                                left: -((scale - 1) * 300), 
                                right: (scale - 1) * 300, 
                                top: -((scale - 1) * 300), 
                                bottom: (scale - 1) * 300 
                              }}
                              dragElastic={0.05}
                              initial={false}
                              whileTap={{ cursor: 'grabbing' }}
                            />
                            {scale === 1 && (
                              <div className="absolute inset-0 pointer-events-none flex items-center justify-center md:hidden opacity-0 hover:opacity-100 transition-opacity">
                                <div className="bg-black/40 text-white px-3 py-1 rounded-full text-[10px] backdrop-blur-sm">Pinch to Zoom</div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-3 text-slate-400 py-20 w-full">
                            <RefreshCw size={32} className="animate-spin" />
                            <p className="text-[10px] font-bold uppercase tracking-widest">Generating High-Res Preview...</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Exact Export Hidden High-Res Table Root */}
                  <ExportTable ref={hiddenTableRef} processedData={processedData} />

                  {/* Bottom Action Bar */}
                  <div className="w-full flex md:flex-row flex-col items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800 mt-2">
                    <button 
                      onClick={fetchData}
                      disabled={loading}
                      className="w-full md:w-auto flex items-center justify-center gap-2 bg-white dark:bg-[#1e293b] hover:bg-slate-50 dark:hover:bg-[#334155] border border-slate-300 dark:border-[#334155] text-slate-700 dark:text-slate-200 px-6 py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-50 shadow-sm"
                      title="Refresh Data"
                    >
                      <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                      Refresh
                    </button>
                    <div className="flex w-full md:w-auto gap-3">
                      <button 
                        onClick={() => handleCaptureAction('download')}
                        disabled={isCapturing}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white dark:bg-[#1e293b] hover:bg-slate-50 dark:hover:bg-[#334155] border border-slate-300 dark:border-[#334155] text-slate-700 dark:text-slate-200 px-6 py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-50 shadow-sm"
                        title={`Download ${exportFormat.toUpperCase()}`}
                      >
                        <Download size={18} />
                        <span className="md:inline hidden">Download</span>
                        <span className="md:hidden">Save</span>
                      </button>
                      <a 
                        href={IMD_URL} 
                        target="_blank" rel="noopener noreferrer"
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white dark:bg-[#1e293b] hover:bg-slate-50 dark:hover:bg-[#334155] border border-slate-300 dark:border-[#334155] text-slate-700 dark:text-slate-200 px-6 py-3 rounded-xl text-sm font-bold transition-all shadow-sm"
                        title="Open Source"
                      >
                        <ExternalLink size={18} />
                        <span className="md:inline hidden">Source</span>
                        <span className="md:hidden">Link</span>
                      </a>
                    </div>
                    <button 
                      onClick={() => handleCaptureAction('share')}
                      disabled={isCapturing}
                      className="w-full md:w-auto flex items-center justify-center gap-2 bg-[#10b981] hover:bg-[#059669] text-white px-8 py-3 rounded-xl text-sm font-bold transition-all shadow-md active:scale-[0.98] disabled:opacity-50"
                      title="Share to WhatsApp"
                    >
                      <Share2 size={18} />
                      Share to WhatsApp
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Capture Overlay */}
      {isCapturing && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex flex-col items-center justify-center gap-4">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-2xl flex flex-col items-center gap-3 border border-slate-200 dark:border-slate-700">
            <RefreshCw size={32} className="animate-spin text-blue-600 dark:text-blue-500" />
            <p className="font-bold text-xs uppercase tracking-widest text-slate-700 dark:text-slate-300">Processing {exportFormat}...</p>
          </div>
        </div>
      )}
    </div>
  );
}

