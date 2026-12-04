"use client";

import { useEffect, useMemo, useState } from "react";
import NextImage from "next/image";
import { Download, FileImage, FilePlus2, FileText, LoaderCircle, MoveDown, MoveUp, ShieldCheck, Upload, X } from "lucide-react";

function FileDrop({ accept, multiple = false, onFiles, note }: { accept: string; multiple?: boolean; onFiles: (files: File[]) => void; note: string }) {
  const [dragging, setDragging] = useState(false);
  return <label className={`file-drop ${dragging ? "dragging" : ""}`} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); onFiles(Array.from(event.dataTransfer.files)); }}>
    <input type="file" accept={accept} multiple={multiple} onChange={(event) => { if (event.target.files) onFiles(Array.from(event.target.files)); event.target.value = ""; }} />
    <span className="upload-icon"><Upload size={19} /></span><strong>Drop files here or <em>browse</em></strong><small>{note}</small>
  </label>;
}

function FileQueue({ files, onChange, kind }: { files: File[]; onChange: (files: File[]) => void; kind: "image" | "pdf" }) {
  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= files.length) return;
    const updated = [...files];
    [updated[index], updated[target]] = [updated[target], updated[index]];
    onChange(updated);
  };
  const Icon = kind === "pdf" ? FileText : FileImage;
  return <ul className="file-list">{files.map((file, index) => <li key={`${file.name}-${file.lastModified}-${index}`}>
    <Icon size={18} /><span title={file.name}>{file.name}<small>{(file.size / 1024 / 1024).toFixed(2)} MB</small></span>
    <button className="icon-button small-icon" onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Move ${file.name} up`}><MoveUp size={15} /></button>
    <button className="icon-button small-icon" onClick={() => move(index, 1)} disabled={index === files.length - 1} aria-label={`Move ${file.name} down`}><MoveDown size={15} /></button>
    <button className="icon-button small-icon remove-file" onClick={() => onChange(files.filter((_, fileIndex) => fileIndex !== index))} aria-label={`Remove ${file.name}`}><X size={15} /></button>
  </li>)}</ul>;
}

function saveFile(bytes: Uint8Array, name: string, type: string) {
  const safeBytes = new Uint8Array(bytes.byteLength);
  safeBytes.set(bytes);
  const blob = new Blob([safeBytes.buffer], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function useProcessing() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try { await action(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Something went wrong while processing your file."); }
    finally { setBusy(false); }
  };
  return { busy, error, setError, run };
}

function ImageResizer() {
  const [file, setFile] = useState<File | null>(null);
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [keepRatio, setKeepRatio] = useState(true);
  const [format, setFormat] = useState("image/png");
  const { busy, error, setError, run } = useProcessing();
  const preview = useMemo(() => file ? URL.createObjectURL(file) : "", [file]);
  useEffect(() => {
    if (!file || !preview) return;
    const image = new window.Image();
    image.onload = () => { setWidth(String(image.naturalWidth)); setHeight(String(image.naturalHeight)); };
    image.onerror = () => setError("This image could not be opened.");
    image.src = preview;
    return () => URL.revokeObjectURL(preview);
  }, [file, preview, setError]);

  const updateWidth = (next: string) => {
    setWidth(next);
    const image = document.querySelector<HTMLImageElement>(".image-preview");
    if (keepRatio && image?.naturalWidth && Number(next) > 0) setHeight(String(Math.max(1, Math.round(Number(next) * image.naturalHeight / image.naturalWidth))));
  };
  const updateHeight = (next: string) => {
    setHeight(next);
    const image = document.querySelector<HTMLImageElement>(".image-preview");
    if (keepRatio && image?.naturalHeight && Number(next) > 0) setWidth(String(Math.max(1, Math.round(Number(next) * image.naturalWidth / image.naturalHeight))));
  };

  const resize = () => run(async () => {
    if (!file) throw new Error("Choose an image to resize.");
    const targetWidth = Number(width);
    const targetHeight = Number(height);
    if (!Number.isInteger(targetWidth) || !Number.isInteger(targetHeight) || targetWidth < 1 || targetHeight < 1 || targetWidth > 12000 || targetHeight > 12000) {
      throw new Error("Width and height must be whole numbers between 1 and 12,000 pixels.");
    }
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const context = canvas.getContext("2d");
    if (!context) { bitmap.close(); throw new Error("Canvas is not available in this browser."); }
    context.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, format, 0.92));
    if (!blob) throw new Error("The browser could not export this image format.");
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${file.name.replace(/\.[^.]+$/, "")}-resized.${format.split("/")[1]}`;
    anchor.click();
    URL.revokeObjectURL(url);
  });

  return <div className="tool-content">
    {!file && <FileDrop accept="image/*" onFiles={(files) => { const selected = files[0]; if (selected) setFile(selected); }} note="JPG, PNG, WebP or GIF · processed locally" />}
    {file && <div className="image-preview-wrap"><NextImage className="image-preview" src={preview} alt="Selected image preview" width={800} height={600} unoptimized /><button className="icon-button image-remove" onClick={() => setFile(null)} aria-label="Remove selected image"><X size={17} /></button></div>}
    {file && <>
      <div className="field-grid">
        <label className="field-label">Width (px)<input className="tool-input" type="number" min="1" max="12000" value={width} onChange={(event) => updateWidth(event.target.value)} /></label>
        <label className="field-label">Height (px)<input className="tool-input" type="number" min="1" max="12000" value={height} onChange={(event) => updateHeight(event.target.value)} /></label>
      </div>
      <div className="resize-options"><label><input type="checkbox" checked={keepRatio} onChange={(event) => { const enabled = event.target.checked; setKeepRatio(enabled); if (enabled) { const image = document.querySelector<HTMLImageElement>(".image-preview"); if (image?.naturalWidth) setHeight(String(Math.max(1, Math.round(Number(width) * image.naturalHeight / image.naturalWidth)))); } }} /> Maintain aspect ratio</label><label className="field-label">Format<select className="tool-input" value={format} onChange={(event) => setFormat(event.target.value)}><option value="image/png">PNG</option><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option></select></label></div>
      <button className="primary-button" disabled={busy} onClick={resize}>{busy ? <LoaderCircle className="spin" size={16} /> : <Download size={16} />} Resize & download</button>
    </>}
    {error && <p className="error-text">{error}</p>}
    <p className="privacy-note"><ShieldCheck size={15} /> Images stay on your device. Nothing is uploaded.</p>
  </div>;
}

function JpgToPdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [pageSize, setPageSize] = useState<"a4" | "letter" | "image">("a4");
  const { busy, error, run } = useProcessing();
  const create = () => run(async () => {
    if (files.length === 0) throw new Error("Add at least one JPG image.");
    const { jpgsToPdf } = await import("@/lib/pdf-operations");
    saveFile(await jpgsToPdf(files, pageSize), "images.pdf", "application/pdf");
  });
  return <div className="tool-content">
    <FileDrop accept="image/jpeg,.jpg,.jpeg" multiple onFiles={(added) => setFiles((current) => [...current, ...added.filter((file) => !current.some((item) => item.name === file.name && item.lastModified === file.lastModified))])} note="JPG images · arrange them in your preferred order" />
    {files.length > 0 && <FileQueue files={files} onChange={setFiles} kind="image" />}
    <label className="field-label">Page size<select className="tool-input" value={pageSize} onChange={(event) => setPageSize(event.target.value as typeof pageSize)}><option value="a4">A4</option><option value="letter">US Letter</option><option value="image">Fit to image</option></select></label>
    <button className="primary-button" disabled={busy || files.length === 0} onClick={create}>{busy ? <LoaderCircle className="spin" size={16} /> : <FilePlus2 size={16} />} Create PDF</button>
    {error && <p className="error-text">{error}</p>}
    <p className="privacy-note"><ShieldCheck size={15} /> Your images are processed locally in your browser.</p>
  </div>;
}

function MergePdf() {
  const [files, setFiles] = useState<File[]>([]);
  const { busy, error, run } = useProcessing();
  const merge = () => run(async () => {
    const { mergePdfs } = await import("@/lib/pdf-operations");
    saveFile(await mergePdfs(files), "merged.pdf", "application/pdf");
  });
  return <div className="tool-content">
    <FileDrop accept="application/pdf,.pdf" multiple onFiles={(added) => setFiles((current) => [...current, ...added.filter((file) => !current.some((item) => item.name === file.name && item.lastModified === file.lastModified))])} note="Add two or more PDF files · reorder before merging" />
    {files.length > 0 && <FileQueue files={files} onChange={setFiles} kind="pdf" />}
    <button className="primary-button" disabled={busy || files.length < 2} onClick={merge}>{busy ? <LoaderCircle className="spin" size={16} /> : <FilePlus2 size={16} />} Merge PDFs</button>
    {error && <p className="error-text">{error}</p>}
    <p className="privacy-note"><ShieldCheck size={15} /> PDFs are merged on your device and never uploaded.</p>
  </div>;
}

function SplitPdf() {
  const [file, setFile] = useState<File | null>(null);
  const [range, setRange] = useState("");
  const [total, setTotal] = useState<number | null>(null);
  const [pageError, setPageError] = useState("");
  const { busy, error, run } = useProcessing();
  useEffect(() => {
    let active = true;
    if (!file) return;
    void import("pdf-lib").then(async ({ PDFDocument }) => {
      const document = await PDFDocument.load(await file.arrayBuffer());
      if (active) setTotal(document.getPageCount());
    }).catch((reason: unknown) => {
      if (active) setTotal(null);
      if (active) setPageError(reason instanceof Error ? `Could not read this PDF: ${reason.message}` : "Could not read this PDF.");
    });
    return () => { active = false; };
  }, [file]);
  const split = () => run(async () => {
    if (!file) throw new Error("Choose a PDF to extract pages from.");
    const { splitPdf } = await import("@/lib/pdf-operations");
    saveFile(await splitPdf(file, range), "extracted-pages.pdf", "application/pdf");
  });
  return <div className="tool-content">
    {!file ? <FileDrop accept="application/pdf,.pdf" onFiles={(files) => { if (files[0]) { setFile(files[0]); setRange(""); setTotal(null); setPageError(""); } }} note="Select a PDF to see its page count" /> : <div className="selected-file"><FileText size={19} /><span>{file.name}<small>{total === null ? "Reading pages…" : `${total} ${total === 1 ? "page" : "pages"}`}</small></span><button className="icon-button" onClick={() => { setFile(null); setRange(""); setTotal(null); setPageError(""); }} aria-label="Remove PDF"><X size={16} /></button></div>}
    <label className="field-label">Pages to extract<input className="tool-input" value={range} onChange={(event) => setRange(event.target.value)} placeholder="e.g. 1, 3-5, 8" /></label>
    <p className="helper-text">Enter page numbers and ranges separated by commas. Page order in the PDF is kept ascending.</p>
    <button className="primary-button" disabled={busy || !file || total === null || !range.trim()} onClick={split}>{busy ? <LoaderCircle className="spin" size={16} /> : <Download size={16} />} Extract pages</button>
    {(error || pageError) && <p className="error-text">{error || pageError}</p>}
    <p className="privacy-note"><ShieldCheck size={15} /> PDF processing happens locally in your browser.</p>
  </div>;
}

export default function FileTool({ toolId }: { toolId: string }) {
  if (toolId === "image-resizer") return <ImageResizer />;
  if (toolId === "jpg-to-pdf") return <JpgToPdf />;
  if (toolId === "merge-pdf") return <MergePdf />;
  return <SplitPdf />;
}
