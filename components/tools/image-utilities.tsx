"use client";

import NextImage from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Copy, Download, ShieldCheck, Upload, X } from "lucide-react";
import { complementaryColor, parseHexColor, rgbToHex, rgbToHsl } from "@/lib/phase-two";

function useObjectUrl(blob: Blob | File | null) {
  const url = useMemo(() => blob ? URL.createObjectURL(blob) : "", [blob]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  return url;
}

function ImageUploader({ onSelect, note }: { onSelect: (file: File) => void; note: string }) {
  const [dragging, setDragging] = useState(false);
  const acceptFile = (file?: File) => {
    if (file) onSelect(file);
  };
  return <label className={`file-drop ${dragging ? "dragging" : ""}`} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); acceptFile(event.dataTransfer.files[0]); }}>
    <input type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onChange={(event) => { acceptFile(event.target.files?.[0]); event.target.value = ""; }} />
    <span className="upload-icon"><Upload size={19} /></span><strong>Drop an image or <em>browse</em></strong><small>{note}</small>
  </label>;
}

function ImagePreview({ src, label }: { src: string; label: string }) {
  return <div className="image-preview-wrap"><NextImage className="image-preview" src={src} alt={label} width={600} height={400} unoptimized /></div>;
}

function formatBytes(bytes: number) {
  return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function useCopy() {
  const [notice, setNotice] = useState("");
  const copy = async (value: string) => {
    try { await navigator.clipboard.writeText(value); setNotice("Copied."); }
    catch { setNotice("Clipboard access is unavailable in this browser."); }
    window.setTimeout(() => setNotice(""), 1800);
  };
  return { notice, copy };
}

function processCanvas(file: File, type: string, quality: number) {
  return createImageBitmap(file).then((bitmap) => new Promise<Blob>((resolve, reject) => {
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");
    if (!context) { bitmap.close(); reject(new Error("Canvas is unavailable in this browser.")); return; }
    if (type === "image/jpeg") {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    context.drawImage(bitmap, 0, 0);
    bitmap.close();
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("The browser could not export this image format.")), type, quality);
  }));
}

function ImageCompressor() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(75);
  const [format, setFormat] = useState<"image/jpeg" | "image/webp" | "image/png">("image/webp");
  const [output, setOutput] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const sourceUrl = useObjectUrl(file);
  const outputUrl = useObjectUrl(output);
  const saved = file && output ? Math.max(0, Math.round((1 - output.size / file.size) * 100)) : 0;
  const compress = async () => {
    if (!file) { setError("Choose an image to compress."); return; }
    setBusy(true);
    setError("");
    try {
      const blob = await processCanvas(file, format, quality / 100);
      setOutput(blob);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not compress this image."); }
    finally { setBusy(false); }
  };
  return <div className="tool-content">
    {!file && <ImageUploader onSelect={(selected) => { setFile(selected); setOutput(null); }} note="JPG, PNG, or WebP · processed locally" />}
    {file && <div className="image-tool-grid"><div><span className="eyebrow">ORIGINAL · {formatBytes(file.size)}</span><ImagePreview src={sourceUrl} label="Original uploaded image" /></div>{output && <div><span className="eyebrow">COMPRESSED · {formatBytes(output.size)}</span><ImagePreview src={outputUrl} label="Compressed image preview" /></div>}</div>}
    {file && <div className="field-grid">
      <label className="field-label range-label">Quality <strong>{quality}%</strong><input type="range" min="10" max="100" value={quality} onChange={(event) => { setQuality(Number(event.target.value)); setOutput(null); }} /></label>
      <label className="field-label">Output format<select className="tool-input" value={format} onChange={(event) => { setFormat(event.target.value as typeof format); setOutput(null); }}><option value="image/webp">WebP (lossy)</option><option value="image/jpeg">JPEG (lossy)</option><option value="image/png">PNG (lossless)</option></select></label>
    </div>}
    {file && <p className="helper-text">JPEG and WebP use lossy quality settings. PNG export is lossless; the quality slider does not reduce PNG file size.</p>}
    {output && <div className="conversion-result"><div><span>SIZE CHANGE</span><strong>{saved}% smaller</strong><small>{formatBytes(file!.size)} → {formatBytes(output.size)}</small></div><button className="secondary-button" onClick={() => downloadBlob(output, `${file!.name.replace(/\.[^.]+$/, "")}-compressed.${format.split("/")[1]}`)}><Download size={15} /> Download</button></div>}
    {file && <div className="button-row"><button className="primary-button" disabled={busy} onClick={compress}>{busy ? "Compressing…" : "Compress image"}</button><button className="icon-button" aria-label="Remove selected image" onClick={() => { setFile(null); setOutput(null); setError(""); }}><X size={16} /></button></div>}
    {error && <p className="error-text">{error}</p>}
    <p className="privacy-note"><ShieldCheck size={15} /> The image never leaves your device.</p>
  </div>;
}

function ImageFormatConverter() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<"image/jpeg" | "image/png" | "image/webp">("image/webp");
  const [quality, setQuality] = useState(85);
  const [output, setOutput] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const sourceUrl = useObjectUrl(file);
  const outputUrl = useObjectUrl(output);
  const convert = async () => {
    if (!file) { setError("Choose an image to convert."); return; }
    setBusy(true);
    setError("");
    try { setOutput(await processCanvas(file, format, quality / 100)); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not convert this image."); }
    finally { setBusy(false); }
  };
  return <div className="tool-content">
    {!file && <ImageUploader onSelect={(selected) => { setFile(selected); setOutput(null); }} note="JPG, PNG, or WebP · transparent backgrounds are preserved for PNG/WebP" />}
    {file && <div className="image-tool-grid"><div><span className="eyebrow">ORIGINAL · {file.type.split("/")[1]?.toUpperCase() || "IMAGE"}</span><ImagePreview src={sourceUrl} label="Original image" /></div>{output && <div><span className="eyebrow">CONVERTED · {format.split("/")[1].toUpperCase()}</span><ImagePreview src={outputUrl} label="Converted image preview" /></div>}</div>}
    {file && <div className="field-grid"><label className="field-label">Output format<select className="tool-input" value={format} onChange={(event) => { setFormat(event.target.value as typeof format); setOutput(null); }}><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></label>{format !== "image/png" && <label className="field-label range-label">Quality <strong>{quality}%</strong><input type="range" min="10" max="100" value={quality} onChange={(event) => { setQuality(Number(event.target.value)); setOutput(null); }} /></label>}</div>}
    {file && format === "image/jpeg" && <p className="helper-text">Transparent pixels are composited onto white because JPEG does not support transparency.</p>}
    {output && <p className="helper-text">Original: {formatBytes(file!.size)} · Converted: {formatBytes(output.size)}</p>}
    {file && <div className="button-row"><button className="primary-button" disabled={busy} onClick={convert}>{busy ? "Converting…" : "Convert image"}</button><button className="icon-button" aria-label="Remove selected image" onClick={() => { setFile(null); setOutput(null); setError(""); }}><X size={16} /></button>{output && <button className="secondary-button" onClick={() => downloadBlob(output, `${file.name.replace(/\.[^.]+$/, "")}.${format.split("/")[1]}`)}><Download size={15} /> Download</button>}</div>}
    {error && <p className="error-text">{error}</p>}
    <p className="privacy-note"><ShieldCheck size={15} /> All conversion happens locally in your browser.</p>
  </div>;
}

function ColorPicker() {
  const [hex, setHex] = useState("#4F46E5");
  const [error, setError] = useState("");
  const { notice, copy } = useCopy();
  const rgb = useMemo(() => { try { return parseHexColor(hex); } catch { return null; } }, [hex]);
  const hsl = rgb ? rgbToHsl(rgb) : null;
  const complementary = rgb ? rgbToHex(complementaryColor(rgb)) : "";
  const updateFromPicker = (value: string) => { setHex(value.toUpperCase()); setError(""); };
  const submitHex = (value: string) => {
    try { const color = parseHexColor(value); setHex(rgbToHex(color).toUpperCase()); setError(""); }
    catch (reason) { setHex(value); setError(reason instanceof Error ? reason.message : "Enter a valid HEX color."); }
  };
  const copyValue = (value: string) => <button className="icon-button small-icon" onClick={() => copy(value)} aria-label={`Copy ${value}`}><Copy size={14} /></button>;
  return <div className="tool-content">
    <div className="color-picker-panel"><input className="color-input-native" aria-label="Choose a color" type="color" value={rgb ? rgbToHex(rgb) : "#4f46e5"} onChange={(event) => updateFromPicker(event.target.value)} /><div><strong>Choose a color</strong><span>Use the picker or enter a HEX value.</span></div></div>
    <label className="field-label">HEX<input className="tool-input color-hex-input" value={hex} onChange={(event) => submitHex(event.target.value)} placeholder="#4F46E5" /></label>
    {error && <p className="error-text">{error}</p>}
    {rgb && hsl && <div className="color-values">
      <div className="color-value"><span>HEX</span><strong>{rgbToHex(rgb).toUpperCase()}</strong>{copyValue(rgbToHex(rgb).toUpperCase())}</div>
      <div className="color-value"><span>RGB</span><strong>rgb({rgb.r}, {rgb.g}, {rgb.b})</strong>{copyValue(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`)}</div>
      <div className="color-value"><span>HSL</span><strong>hsl({hsl.h}, {hsl.s}%, {hsl.l}%)</strong>{copyValue(`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`)}</div>
      <div className="color-value"><span>COMPLEMENT</span><strong>{complementary.toUpperCase()}</strong>{copyValue(complementary.toUpperCase())}</div>
    </div>}
    {notice && <p className="success-text">{notice}</p>}
  </div>;
}

export default function ImageUtilityTool({ toolId }: { toolId: string }) {
  if (toolId === "image-compressor") return <ImageCompressor />;
  if (toolId === "image-format-converter") return <ImageFormatConverter />;
  return <ColorPicker />;
}
