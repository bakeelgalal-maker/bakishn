
import { useState, useCallback } from 'react';

// This lets TypeScript know about the jsPDF global object from the script tag
declare const jspdf: any;

export const usePdfGenerator = () => {
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

    const generatePdf = useCallback(async (images: string[], theme: string, childsName: string) => {
        setIsGeneratingPdf(true);
        try {
            const { jsPDF } = jspdf;
            const doc = new jsPDF('p', 'mm', 'a4');
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();
            const margin = 15;

            // --- Cover Page ---
            doc.setFillColor(236, 248, 255); // Light blue background
            doc.rect(0, 0, pageWidth, pageHeight, 'F');
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(28);
            doc.setTextColor(30, 58, 138); // Dark blue text
            doc.text(`${childsName}'s`, pageWidth / 2, pageHeight / 2 - 30, { align: 'center' });
            doc.text(`Coloring Adventure!`, pageWidth / 2, pageHeight / 2 - 15, { align: 'center' });
            
            doc.setFontSize(18);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(100, 116, 139); // Gray text
            doc.text(`A Fun Book About ${theme}`, pageWidth / 2, pageHeight / 2, { align: 'center' });

            // Add a small version of the first image to the cover
            const imgData = images[0];
            const imgProps = doc.getImageProperties(imgData);
            const imgWidth = 60;
            const imgHeight = (imgProps.height * imgWidth) / imgProps.width;
            doc.addImage(imgData, 'PNG', (pageWidth - imgWidth) / 2, pageHeight / 2 + 20, imgWidth, imgHeight);


            // --- Coloring Pages ---
            for (let i = 0; i < images.length; i++) {
                doc.addPage();
                const image = images[i];
                const imageProps = doc.getImageProperties(image);
                
                const availableWidth = pageWidth - 2 * margin;
                const availableHeight = pageHeight - 2 * margin;

                let imgDisplayWidth = imageProps.width;
                let imgDisplayHeight = imageProps.height;
                const ratio = imgDisplayWidth / imgDisplayHeight;

                if (imgDisplayWidth > availableWidth) {
                    imgDisplayWidth = availableWidth;
                    imgDisplayHeight = imgDisplayWidth / ratio;
                }
                if (imgDisplayHeight > availableHeight) {
                    imgDisplayHeight = availableHeight;
                    imgDisplayWidth = imgDisplayHeight * ratio;
                }

                const x = (pageWidth - imgDisplayWidth) / 2;
                const y = (pageHeight - imgDisplayHeight) / 2;

                doc.addImage(image, 'PNG', x, y, imgDisplayWidth, imgDisplayHeight);
                 // Add page number
                doc.setFontSize(10);
                doc.setTextColor(150);
                doc.text(`Page ${i + 1}`, pageWidth / 2, pageHeight - 5, { align: 'center' });
            }

            doc.save(`${childsName}_${theme}_coloring_book.pdf`);

        } catch (error) {
            console.error("Failed to generate PDF:", error);
            alert("Sorry, there was an error creating the PDF.");
        } finally {
            setIsGeneratingPdf(false);
        }
    }, []);

    return { generatePdf, isGeneratingPdf };
};
