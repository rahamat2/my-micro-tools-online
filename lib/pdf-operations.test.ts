import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { jpgsToPdf, mergePdfs, splitPdf } from "./pdf-operations";

async function pdfFile(name: string, pageCount: number) {
  const document = await PDFDocument.create();
  for (let index = 0; index < pageCount; index++) document.addPage([300, 400]);
  const bytes = await document.save();
  const safeBytes = new Uint8Array(bytes.byteLength);
  safeBytes.set(bytes);
  return new File([safeBytes.buffer], name, { type: "application/pdf" });
}

describe("local PDF operations", () => {
  it("merges documents in the supplied order", async () => {
    const merged = await mergePdfs([await pdfFile("first.pdf", 1), await pdfFile("second.pdf", 2)]);
    const document = await PDFDocument.load(merged);
    expect(document.getPageCount()).toBe(3);
    await expect(mergePdfs([])).rejects.toThrow("at least two");
  });

  it("extracts selected pages once and rejects out-of-range pages", async () => {
    const source = await pdfFile("source.pdf", 4);
    const result = await splitPdf(source, "4, 1-2, 2");
    expect((await PDFDocument.load(result)).getPageCount()).toBe(3);
    await expect(splitPdf(source, "1, 5")).rejects.toThrow("between 1 and 4");
    await expect(splitPdf(source, "not a page")).rejects.toThrow("page numbers or ranges");
  });

  it("converts multiple valid JPGs into image-sized PDF pages", async () => {
    const rawJpeg = Buffer.from(
      "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAb/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIQAxAAAAH/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAEFAqf/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oACAEDAQE/AR//xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oACAECAQE/AR//xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAY/Al//xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAE/IT//2Q==",
      "base64",
    );
    const jpegBytes = new Uint8Array(rawJpeg.byteLength);
    jpegBytes.set(rawJpeg);
    const images = [
      new File([jpegBytes], "one.jpg", { type: "image/jpeg" }),
      new File([jpegBytes], "two.jpg", { type: "image/jpeg" }),
    ];
    const result = await jpgsToPdf(images, "image");
    expect((await PDFDocument.load(result)).getPageCount()).toBe(2);
    await expect(jpgsToPdf([new File(["not an image"], "bad.png", { type: "image/png" })], "a4")).rejects.toThrow("not a JPG");
  });
});
