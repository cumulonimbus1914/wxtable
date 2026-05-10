import { ExportFormat, SortField, SortOrder, WeatherParam, ViewMode } from "../types/weather";
import { 
  RotateCcw, 
  Image as ImageIcon, 
  Menu, X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (o: boolean) => void;
  exportFormat: ExportFormat;
  setExportFormat: (f: ExportFormat) => void;
  sortField: SortField;
  setSortField: (f: SortField) => void;
  sortOrder: SortOrder;
  setSortOrder: (o: SortOrder) => void;
  rowCount: number;
  setRowCount: (c: number) => void;
  maxRowCount: number;
  viewMode: ViewMode;
  setViewMode: (v: ViewMode | ((prev: ViewMode) => ViewMode)) => void;
  selectedParams: WeatherParam[];
  setSelectedParams: (params: WeatherParam[] | ((prev: WeatherParam[]) => WeatherParam[])) => void;
  resetSettings: () => void;
  logs: string[];
}

export function Sidebar({
  sidebarOpen, setSidebarOpen,
  exportFormat, setExportFormat,
  sortField, setSortField,
  sortOrder, setSortOrder,
  rowCount, setRowCount, maxRowCount,
  viewMode, setViewMode,
  selectedParams, setSelectedParams,
  resetSettings,
  logs
}: SidebarProps) {

  return (
    <>
      {/* Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm transition-opacity"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>
      
      <aside 
        className={`fixed inset-y-0 right-0 w-80 bg-white dark:bg-[#0f172a] border-l border-slate-200 dark:border-[#334155] p-6 flex flex-col gap-6 shrink-0 z-50 transition-transform duration-300 overflow-y-auto ${sidebarOpen ? 'translate-x-0 shadow-2xl' : 'translate-x-full'}`}
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-blue-600 dark:text-[#3b82f6]">WxTable</h1>
          </div>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors border border-slate-200 dark:border-slate-700"
            title="Close Settings"
          >
            <X size={20} />
          </button>
        </div>

        <section className="space-y-3">
          <label className="text-[10px] uppercase font-bold text-slate-500 dark:text-[#64748b] flex items-center gap-2">
            <ImageIcon size={12} /> Export Format
          </label>
          <div className="grid grid-cols-4 gap-2 bg-slate-200 dark:bg-[#1e293b] p-1 rounded-xl">
            {(['jpeg', 'png', 'markdown', 'tsv'] as ExportFormat[]).map(f => (
              <button 
                key={f}
                onClick={() => setExportFormat(f)}
                className={`py-2 text-[10px] uppercase font-bold rounded-lg transition-all ${exportFormat === f ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-600 dark:text-[#94a3b8] hover:text-slate-900 dark:hover:text-[#cbd5e1]'}`}
              >
                {f}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <label className="text-[10px] uppercase font-bold text-slate-500 dark:text-[#64748b] flex items-center gap-2">
            <RotateCcw size={12} /> Sorting & Filters
          </label>
          
          <div className="space-y-2">
            <p className="text-[10px] text-slate-500 dark:text-[#94a3b8] uppercase tracking-wider font-bold">Order By</p>
            <div className="grid grid-cols-2 gap-2">
              {['city', ...(viewMode === 'default' 
                ? ['max', 'min', 'rh1', 'rh2', 'rain0830', 'rain1730'] 
                : selectedParams.flatMap(p => p === 'rh' ? ['rh1', 'rh2'] : [p])
              )].map(f => {
                const label = f.replace('rain0830', 'Rain 0830').replace('rain1730', 'Rain 1730').replace('rh1', 'RH 0830').replace('rh2', 'RH 1730').replace('rh', 'Humidity');
                return (
                  <button 
                    key={f}
                    onClick={() => setSortField(f as SortField)}
                    className={`py-1.5 px-3 text-[10px] uppercase font-bold rounded-lg border text-left flex items-center justify-between transition-all ${sortField === f ? 'bg-blue-100 dark:bg-[#3b82f6]/10 border-blue-500 dark:border-[#3b82f6] text-blue-700 dark:text-[#3b82f6]' : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-[#334155] text-slate-500 dark:text-[#94a3b8] hover:border-slate-300 dark:hover:border-slate-600'}`}
                  >
                    <span className="truncate">{label}</span>
                    {sortField === f && <div className="w-1.5 h-1.5 bg-blue-500 dark:bg-[#3b82f6] rounded-full shrink-0 ml-1" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[10px] text-slate-400 dark:text-[#94a3b8]">Order</p>
            <div className="flex gap-2">
              {(['asc', 'desc'] as SortOrder[]).map(o => (
                <button 
                  key={o}
                  onClick={() => setSortOrder(o)}
                  className={`flex-1 py-2 text-[10px] uppercase font-bold rounded-lg border transition-all ${sortOrder === o ? 'bg-blue-100 dark:bg-[#3b82f6]/10 border-blue-500 dark:border-[#3b82f6] text-blue-700 dark:text-[#3b82f6]' : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-[#334155] text-slate-500 dark:text-[#94a3b8] hover:border-slate-300 dark:hover:border-slate-600'}`}
                >
                  {o === 'asc' ? 'Ascending' : 'Descending'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-[#94a3b8]">
              <span>Show Results</span>
              <span className="font-bold text-blue-600 dark:text-[#3b82f6]">{rowCount} Rows</span>
            </div>
            <input 
              type="range" min="1" max={Math.max(1, maxRowCount)} 
              value={rowCount} 
              onChange={(e) => setRowCount(parseInt(e.target.value))}
              className="w-full h-1.5 bg-slate-200 dark:bg-[#1e293b] rounded-lg appearance-none cursor-pointer accent-blue-600 dark:accent-[#3b82f6]"
            />
          </div>
        </section>

        <div className="space-y-4">
          <button 
            onClick={resetSettings}
            className="w-full py-3 border border-slate-200 dark:border-[#334155] rounded-xl text-[11px] uppercase font-bold text-slate-500 dark:text-[#94a3b8] hover:text-slate-700 dark:hover:text-[#f8fafc] hover:bg-slate-100 dark:hover:bg-[#1e293b] transition-all flex items-center justify-center gap-2"
          >
            <RotateCcw size={14} /> Reset Settings
          </button>

          <label className="flex items-center justify-between p-3 bg-white dark:bg-[#111827] border border-slate-200 dark:border-[#334155] rounded-xl cursor-pointer hover:bg-slate-50 dark:hover:bg-[#1e293b] transition-all group shadow-sm">
            <span className="text-xs font-bold text-slate-700 dark:text-[#f1f5f9] flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-blue-500 dark:bg-[#3b82f6] rounded-full" />
              Table Edit Mode
            </span>
            <input 
              type="checkbox" 
              className="sr-only peer"
              checked={viewMode === 'selective'}
              onChange={() => setViewMode(prev => prev === 'default' ? 'selective' : 'default')}
            />
            <div className="relative w-10 h-5 bg-slate-300 dark:bg-[#334155] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-500 dark:peer-checked:bg-[#3b82f6]"></div>
          </label>

          <AnimatePresence>
            {viewMode === 'selective' && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="space-y-4 overflow-hidden"
              >
                <div className="space-y-2">
                  <p className="text-[10px] text-slate-500 dark:text-[#94a3b8] uppercase tracking-wider font-bold">Select Table Columns</p>
                  <div className="grid grid-cols-2 gap-2">
                    {(['max', 'min', 'rh', 'rain0830', 'rain1730'] as WeatherParam[]).map(p => {
                      const isActive = selectedParams.includes(p);
                      return (
                        <button 
                          key={p}
                          onClick={() => {
                            setSelectedParams(prev => 
                              prev.includes(p) 
                                ? (prev.length > 1 ? prev.filter(x => x !== p) : prev) 
                                : [...prev, p]
                            );
                          }}
                          className={`py-2 px-3 text-[10px] uppercase font-bold rounded-lg border text-left flex items-center justify-between transition-all ${isActive ? 'bg-emerald-100 dark:bg-[#10b981]/10 border-emerald-500 dark:border-[#10b981] text-emerald-700 dark:text-[#10b981]' : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-[#334155] text-slate-500 dark:text-[#94a3b8] hover:border-slate-300 dark:hover:border-slate-600'}`}
                        >
                          <span className="truncate">{p.replace('rain0830', 'Rain 0830').replace('rain1730', 'Rain 1730').replace('rh', 'Humidity')}</span>
                          {isActive && <div className="w-1.5 h-1.5 bg-emerald-500 dark:bg-[#10b981] rounded-full shrink-0 ml-1" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-auto bg-slate-900 dark:bg-[#020617] rounded-xl p-3 font-mono text-[9px] text-emerald-400 dark:text-[#10b981] h-32 overflow-hidden flex flex-col shadow-inner">
          <div className="h-full overflow-y-auto space-y-1 scrollbar-hide opacity-90 leading-tight">
            {logs.map((log, i) => (
              <div key={i}>{log}</div>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
}
