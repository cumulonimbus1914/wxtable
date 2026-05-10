import { toPng, toJpeg } from "html-to-image";
import { ExportFormat, ProcessedData } from "../types/weather";
import { EXPORT_OPTIONS } from "../constants/weather";
import { generateMarkdownReport, generateTsvReport } from "../utils/weatherUtils";

export const captureTable = async (
  element: HTMLDivElement | null,
  format: ExportFormat,
  processedData: ProcessedData | null,
  addLog: (msg: string) => void
) => {
  if (!element || !processedData) return null;

  addLog(`Generating ${format.toUpperCase()}...`);

  try {
    if (format === 'markdown') {
      const md = generateMarkdownReport(processedData);
      await navigator.clipboard.writeText(md);
      addLog("Markdown copied to clipboard.");
      return { type: 'text' as const, content: md };
    }
    
    if (format === 'tsv') {
      const tsv = generateTsvReport(processedData);
      return { type: 'text' as const, content: tsv };
    }

    const options = {
      ...(format === 'png' ? EXPORT_OPTIONS.PNG : EXPORT_OPTIONS.JPEG),
      skipFonts: true,
      style: {
        fontFamily: "Verdana, Geneva, sans-serif"
      },
      filter: (node: Node) => {
        // More robust filter to prevent accessing cross-origin stylesheets
        if (node instanceof HTMLElement && (node.tagName === 'STYLE' || node.tagName === 'LINK')) {
          return false;
        }
        return true;
      }
    };

    const dataUrl = format === 'png'
      ? await toPng(element, options)
      : await toJpeg(element, options);

    return { type: 'image' as const, content: dataUrl };
  } catch (err) {
    addLog("Capture failed.");
    console.error(err);
    return null;
  }
};

export const downloadImage = (content: string, format: ExportFormat, addLog: (msg: string) => void, isText: boolean = false) => {
  const now = new Date();
  // Adjust to IST (UTC + 5:30)
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(now.getTime() + istOffset);
  
  const yymmdd = istDate.toISOString().slice(2, 10).replace(/-/g, '');
  const hhmm = istDate.toISOString().slice(11, 16).replace(/:/g, '');
  
  const fileName = `vid_obs_${yymmdd}_${hhmm}`;

  const link = document.createElement("a");
  
  // Choose correct extension, format markdown might be txt or md
  let ext: string = format;
  if(format === 'markdown') ext = 'md';
  
  link.download = `${fileName}.${ext}`;
  
  if (isText) {
    const encodedUri = encodeURI("data:text/plain;charset=utf-8," + content);
    link.href = encodedUri;
  } else {
    link.href = content;
  }
  
  link.click();
  addLog("Export complete.");
};

export const shareWhatsApp = async (
  result: { type: 'text' | 'image'; content: string },
  format: ExportFormat,
  addLog: (msg: string) => void
) => {
  const message = result.type === 'text'
    ? result.content
    : `Latest Vidarbha Weather Observations 🌦️\nView live at imdnagpur.gov.in`;

  if (result.type === 'text') {
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank');
    addLog("Text shared.");
  } else {
    if (navigator.share) {
      const now = new Date();
      const istDate = new Date(now.getTime() + (5.5 * 60 * 60 * 1000));
      const yymmdd = istDate.toISOString().slice(2, 10).replace(/-/g, '');
      const hhmm = istDate.toISOString().slice(11, 16).replace(/:/g, '');
      const fileName = `vid_obs_${yymmdd}_${hhmm}`;

      const blob = await (await fetch(result.content)).blob();
      const file = new File([blob], `${fileName}.${format}`, { type: `image/${format}` });
      try {
        await navigator.share({
          files: [file],
          title: 'RMC Nagpur OBS',
          text: message,
        });
        addLog("System share invoked.");
      } catch (e) {
        window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank');
        addLog("Shared via WhatsApp fallback.");
      }
    } else {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank');
      addLog("Shared via WhatsApp.");
    }
  }
};
