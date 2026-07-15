import { useState } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

/**
 * Captures the element with id="dashboard-export-area" and saves it as a PDF.
 */
export default function ExportButton({ targetId = 'dashboard-export-area' }) {
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    const node = document.getElementById(targetId);
    if (!node) return;

    setExporting(true);
    try {
      const canvas = await html2canvas(node, {
        backgroundColor: '#0a0d0c',
        scale: 2,
        useCORS: true,
      });
      const imgData = canvas.toDataURL('image/png');

      const pdf = new jsPDF({
        orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height],
      });
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save(`progress-report-${new Date().toISOString().slice(0, 10)}.pdf`);
    } finally {
      setExporting(false);
    }
  };

  return (
    <button className="btn btn-secondary" onClick={handleExport} disabled={exporting}>
      {exporting ? 'Exporting…' : '⬇ Export PDF'}
    </button>
  );
}
