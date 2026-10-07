const { PDFParse } = require('pdf-parse');

/**
 * Extracts page-aware structured content from a PDF document buffer
 * @param {Buffer} dataBuffer 
 * @returns {Promise<{
 *   text: string, 
 *   numPages: number, 
 *   pages: Array<{pageNumber: number, text: string, charCount: number, lines: Array<string>}>,
 *   chunks: Array<{chunkId: string, pageNumber: number, text: string, approxHeading: string}>,
 *   title: string
 * }>}
 */
const extractTextFromPDF = async (dataBuffer, originalFilename = '') => {
  try {
    if (!dataBuffer || !Buffer.isBuffer(dataBuffer)) {
      throw new Error('Invalid PDF file buffer received');
    }

    const parser = new PDFParse({ data: dataBuffer });
    const result = await parser.getText();
    
    const numPages = result.total || (result.pages ? result.pages.length : 1);
    const rawPages = result.pages || [];

    const pages = [];
    const chunks = [];
    let combinedText = '';

    for (let i = 0; i < (rawPages.length > 0 ? rawPages.length : 1); i++) {
      const pageNumber = i + 1;
      const rawPageText = rawPages[i]?.text || (i === 0 ? (result.text || '') : '');
      
      // Clean page text while preserving line integrity for formulas and code
      const cleanPageText = rawPageText
        .replace(/\r\n/g, '\n')
        .replace(/[ \t]+/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

      const lines = cleanPageText
        .split('\n')
        .map(l => l.trim())
        .filter(l => l.length > 0);

      pages.push({
        pageNumber,
        text: cleanPageText,
        charCount: cleanPageText.length,
        lines
      });

      combinedText += `\n--- [Page ${pageNumber}] ---\n` + cleanPageText;

      // Create contextual chunks for this page
      const paragraphs = cleanPageText.split(/\n\s*\n/).filter(p => p.trim().length > 30);
      paragraphs.forEach((p, pIdx) => {
        const pLines = p.split('\n');
        const firstLine = pLines[0] || '';
        const approxHeading = (firstLine.length < 70 && !firstLine.endsWith('.')) 
          ? firstLine 
          : `Page ${pageNumber} Section ${pIdx + 1}`;

        chunks.push({
          chunkId: `chunk_p${pageNumber}_${pIdx + 1}`,
          pageNumber,
          approxHeading,
          text: p.trim()
        });
      });
    }

    // Determine an intelligent document title
    const cleanFileName = (originalFilename || '').replace(/\.[^/.]+$/, '').trim();
    let extractedTitle = cleanFileName || 'Uploaded Study Material';

    if (pages[0] && pages[0].lines.length > 0) {
      const candidate = pages[0].lines.find(l => 
        l.length > 3 && l.length < 80 && 
        !l.toLowerCase().includes('page') && 
        !l.toLowerCase().includes('copyright') &&
        !l.toLowerCase().includes('all rights reserved')
      );
      if (candidate) {
        const cleanCandidate = candidate.replace(/^[0-9\W]+/, '').trim();
        // If candidate is too short like "Unit-1", combine with filename or second line
        if (cleanCandidate.length > 5 && !cleanCandidate.toLowerCase().match(/^unit[-\s]*\d+$/i)) {
          extractedTitle = cleanCandidate;
        } else if (cleanFileName) {
          extractedTitle = cleanFileName;
        } else if (pages[0].lines.length > 1) {
          extractedTitle = `${cleanCandidate}: ${pages[0].lines[1].replace(/[:]+$/, '').trim()}`;
        }
      }
    }

    console.log(`[PDF Parser] Extracted ${pages.length} pages, ${chunks.length} chunks, total ${combinedText.length} chars. Document Title: "${extractedTitle}"`);

    return {
      text: combinedText.trim(),
      rawText: result.text || '',
      numPages,
      pages,
      chunks,
      title: extractedTitle
    };
  } catch (error) {
    console.error('[PDF Parser Error]:', error);
    throw new Error(`Failed to extract text from PDF: ${error.message}`);
  }
};

module.exports = { extractTextFromPDF };
