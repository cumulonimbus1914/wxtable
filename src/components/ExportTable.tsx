import { forwardRef } from "react";
import { ProcessedData } from "../types/weather";

interface ExportTableProps {
  processedData: ProcessedData;
}

export const ExportTable = forwardRef<HTMLDivElement, ExportTableProps>(
  ({ processedData }, ref) => {
    return (
      <div className="absolute opacity-0 -left-[10000px] pointer-events-none">
        <div 
          ref={ref}
          className="bg-white text-[#1e293b]"
          style={{ 
            fontFamily: "Verdana, Geneva, sans-serif",
            padding: '30px',
            width: 'auto',
          }}
        >
          <div className="mb-4">
            <p className="text-[14px] font-bold text-[#ee3333] text-left" style={{ fontFamily: "Verdana" }}>
              Vidarbha Region (Maharashtra) :
            </p>
          </div>

          <div className="flex justify-start w-full pb-1">
            <table className="table-fixed border-collapse" style={{ width: `${processedData.totalWidth}px` }}>
              <colgroup>
                {processedData.colWidths.map((w, idx) => (
                  <col key={idx} style={{ width: `${w}px` }} />
                ))}
              </colgroup>
              <tbody className="bg-white text-[12px] font-medium leading-tight antialiased">
                {processedData.headerRows.map((row, i) => (
                  <tr key={`h-${i}`} style={{ backgroundColor: "#d9edf7" }}>
                    {row.map((cell, j) => {
                      const isDateCell = cell.text.toLowerCase().includes("observed on");
                      return (
                        <td 
                          key={`hc-${j}`}
                          className="border border-[#bfdbfe] p-2"
                          colSpan={typeof cell.colspan === 'number' ? cell.colspan : parseInt(cell.colspan || "1")}
                          rowSpan={typeof cell.rowspan === 'number' ? cell.rowspan : parseInt(cell.rowspan || "1")}
                          style={{ 
                            textAlign: "center",
                            fontWeight: "bold",
                            color: isDateCell ? "#ee3333" : "inherit",
                            fontSize: isDateCell ? "10px" : "inherit",
                            verticalAlign: 'middle',
                            whiteSpace: 'normal',
                          }}
                        >
                          {cell.text}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                {processedData.dataRows.map((row, i) => (
                  <tr key={`d-${i}`} style={{ backgroundColor: i % 2 === 0 ? "#ffffee" : "white" }}>
                    {row.map((cell, j) => (
                      <td 
                        key={`dc-${j}`}
                        className="border border-slate-200 p-2"
                        style={{ 
                          textAlign: "center",
                          fontWeight: j === 0 ? "bold" : "normal",
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {cell.text || "-"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }
);
