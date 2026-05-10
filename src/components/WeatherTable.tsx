import { ProcessedData } from "../types/weather";

interface WeatherTableProps {
  processedData: ProcessedData;
}

export function WeatherTable({ processedData }: WeatherTableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-b-2xl border-x border-b border-slate-200">
      <table className="table-fixed border-collapse" style={{ width: `${processedData.totalWidth}px` }}>
        <colgroup>
          {processedData.colWidths.map((w, idx) => (
            <col key={idx} style={{ width: `${w}px` }} />
          ))}
        </colgroup>
        <thead className="bg-[#d9edf7] text-slate-800 text-xs font-bold border-b-2 border-blue-200">
          {processedData.headerRows.map((row, i) => (
            <tr key={`ui-h-${i}`}>
              {row.map((cell, j) => {
                const isDateCell = cell.text.toLowerCase().includes("observed on");
                return (
                  <th 
                    key={`ui-hc-${j}`}
                    colSpan={typeof cell.colspan === 'number' ? cell.colspan : parseInt(cell.colspan || "1")}
                    rowSpan={typeof cell.rowspan === 'number' ? cell.rowspan : parseInt(cell.rowspan || "1")}
                    className={`p-3 border border-blue-200 text-center align-middle whitespace-normal ${
                      isDateCell ? "text-red-600 text-[10px]" : ""
                    }`}
                  >
                    {cell.text}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody className="text-xs text-slate-700 divide-y divide-slate-200">
          {processedData.dataRows.map((row, i) => (
            <tr 
              key={`ui-d-${i}`} 
              className={`${i % 2 === 0 ? 'bg-[#ffffee]' : 'bg-white'} hover:bg-blue-50 transition-colors duration-150`}
            >
              {row.map((cell, j) => (
                <td 
                  key={`ui-dc-${j}`}
                  className={`p-2.5 border border-slate-200 text-center whitespace-nowrap ${j === 0 ? 'font-bold text-slate-900 text-left pl-3' : ''}`}
                >
                  {cell.text || "-"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
