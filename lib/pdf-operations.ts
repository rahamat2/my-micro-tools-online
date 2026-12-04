import { PDFDocument } from "pdf-lib";

export async function jpgsToPdf(files: File[], pageSize: "a4" | "letter" | "image") {
  const pdf = await PDFDocument.create();
  for (const file of files) {
    if (!file.type.startsWith("image/jpeg") && !/\.jpe?g$/i.test(file.name)) {
      throw new Error(`${file.name} is not a JPG image.`);
    }
    const bytes = await file.arrayBuffer();
    const image = await pdf.embedJpg(bytes);
    const dimensions =
      pageSize === "image"
        ? [image.width, image.height]
        : pageSize === "letter"
          ? [612, 792]
          : [595.28, 841.89];
    const [pageWidth, pageHeight] = dimensions;
    const scale = Math.min(pageWidth / image.width, pageHeight / image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    const page = pdf.addPage([pageWidth, pageHeight]);
    page.drawImage(image, {
      x: (pageWidth - width) / 2,
      y: (pageHeight - height) / 2,
      width,
      height,
    });
  }
  return pdf.save();
}

export async function mergePdfs(files: File[]) {
  if (files.length < 2) throw new Error("Choose at least two PDF files to merge.");
  const output = await PDFDocument.create();
  for (const file of files) {
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      throw new Error(`${file.name} is not a PDF file.`);
    }
    const source = await PDFDocument.load(await file.arrayBuffer());
    const pages = await output.copyPages(source, source.getPageIndices());
    pages.forEach((page) => output.addPage(page));
  }
  return output.save();
}

export async function splitPdf(file: File, range: string) {
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    throw new Error("Choose a valid PDF file.");
  }
  const source = await PDFDocument.load(await file.arrayBuffer());
  const total = source.getPageCount();
  const indexes = new Set<number>();
  for (const part of range.split(",")) {
    const segment = part.trim();
    const match = segment.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) throw new Error("Use page numbers or ranges, e.g. 1, 3-5.");
    const start = Number(match[1]);
    const end = Number(match[2] || match[1]);
    if (start < 1 || end < start || end > total) {
      throw new Error(`Page numbers must be between 1 and ${total}.`);
    }
    for (let page = start; page <= end; page++) indexes.add(page - 1);
  }
  if (indexes.size === 0) throw new Error("Select at least one page.");
  const output = await PDFDocument.create();
  const pages = await output.copyPages(source, [...indexes].sort((a, b) => a - b));
  pages.forEach((page) => output.addPage(page));
  return output.save();
}
