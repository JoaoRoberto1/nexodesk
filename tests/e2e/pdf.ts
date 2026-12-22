/** Read the generated document with PDF.js, including images in its page content. */
export async function readPdf(bytes: Uint8Array): Promise<{
  text: string;
  imageCount: number;
}> {
  const { getDocument, OPS } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const task = getDocument({ data: new Uint8Array(bytes), useSystemFonts: true });
  const document = await task.promise;
  try {
    const pages: string[] = [];
    let imageCount = 0;
    const imageOperations = new Set([
      OPS.paintImageXObject,
      OPS.paintInlineImageXObject,
      OPS.paintImageMaskXObject,
      OPS.paintInlineImageXObjectGroup,
      OPS.paintImageXObjectRepeat,
      OPS.paintImageMaskXObjectRepeat,
    ]);
    for (let number = 1; number <= document.numPages; number++) {
      const page = await document.getPage(number);
      const content = await page.getTextContent();
      pages.push(
        content.items.map((item) => ("str" in item ? item.str : "")).join(" ")
      );
      const operators = await page.getOperatorList();
      imageCount += operators.fnArray.filter((op) => imageOperations.has(op)).length;
    }
    return { text: pages.join(" ").replace(/\s+/g, " "), imageCount };
  } finally {
    await task.destroy();
  }
}
