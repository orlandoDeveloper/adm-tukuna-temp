import {
    createPDF, rotatePDF, pdfArrayToBlob, mergePDF,
} from 'pdf-actions';
import { saveAs } from 'file-saver';

const mergePDFHandler = async (files) => {
    const pdfDocs = [];
    // eslint-disable-next-line no-plusplus
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        // eslint-disable-next-line no-await-in-loop
        const pdfFile = await createPDF.PDFDocumentFromFile(file);
        // eslint-disable-next-line no-await-in-loop
        const pdfToBeAdded = await rotatePDF(pdfFile, file.degrees);
        pdfDocs.push(pdfToBeAdded);
    }
    const mergedPdfFile = await (await mergePDF(pdfDocs)).save();
    const pdfBlob = pdfArrayToBlob(mergedPdfFile);
    saveAs(pdfBlob, 'reporte.pdf');
};

export default mergePDFHandler;
