import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Capture an HTML element by ID and export as high-quality A4 PDF with Vietnamese Unicode support.
 */
export async function exportElementToPdf(
  elementId: string,
  fileName: string = 'BaoCao_TongKet_TrieuTap_MTT64DH.pdf'
): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error(`Element #${elementId} not found`);
  }

  // Temporary show if hidden
  const originalDisplay = element.style.display;
  element.style.display = 'block';

  try {
    const canvas = await html2canvas(element, {
      scale: 2, // High resolution (retina/print quality)
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: 1024,
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = pdf.internal.pageSize.getWidth(); // 210mm
    const pageHeight = pdf.internal.pageSize.getHeight(); // 297mm
    const margin = 10;
    const printWidth = pageWidth - margin * 2;
    const imgHeight = (canvas.height * printWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = margin;

    // First page
    pdf.addImage(imgData, 'JPEG', margin, position, printWidth, imgHeight);
    heightLeft -= (pageHeight - margin * 2);

    // Additional pages if needed
    while (heightLeft > 0) {
      position = heightLeft - imgHeight + margin;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', margin, position, printWidth, imgHeight);
      heightLeft -= (pageHeight - margin * 2);
    }

    pdf.save(fileName);
  } finally {
    element.style.display = originalDisplay;
  }
}
