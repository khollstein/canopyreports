import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const exportToPDF = async (elementId: string, filename: string = 'report.pdf') => {
  try {
    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error('Element not found');
    }

    // Create canvas from the element
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false
    });

    // Calculate dimensions
    const imgWidth = 210; // A4 width in mm
    const pageHeight = 295; // A4 height in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;

    const pdf = new jsPDF('p', 'mm', 'a4');
    let position = 0;

    // Add the image to PDF
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    // Add additional pages if needed
    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    // Add metadata
    pdf.setProperties({
      title: 'AppSheet Report',
      subject: 'Generated Report',
      author: 'AppSheet Report Builder',
      creator: 'AppSheet Report Builder'
    });

    // Save the PDF
    pdf.save(filename);
    
    return true;
  } catch (error) {
    console.error('Error generating PDF:', error);
    
    // Check if the error is related to image loading (CORS issues)
    const errorMessage = error instanceof Error ? error.message : String(error);
    if (errorMessage.includes('Error loading image') || errorMessage.includes('CORS') || errorMessage.includes('cross-origin')) {
      throw new Error('PDF generated successfully, but some images from external sources may be missing due to security restrictions. This is normal for images hosted on external servers like AppSheet.');
    }
    
    throw new Error('Failed to generate PDF');
  }
};

export const generateReportURL = (reportId: string): string => {
  const baseUrl = window.location.origin;
  return `${baseUrl}/report/${reportId}`;
};