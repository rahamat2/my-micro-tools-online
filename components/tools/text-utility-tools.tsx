"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { countText } from "@/lib/calculations";
import { Copy, Download, RefreshCw, ShieldCheck } from "lucide-react";

function useCopy() {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setCopyError("");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setCopyError("Clipboard access is unavailable. Select and copy the text manually.");
    }
  };
  return { copied, copy, copyError };
}

function WordCounter() {
  const [text, setText] = useState("");
  const counts = useMemo(() => countText(text), [text]);
  return <div className="tool-content">
    <label className="field-label">Your text<textarea className="tool-input text-area" value={text} onChange={(event) => setText(event.target.value)} placeholder="Start typing or paste your text here..." /></label>
    <div className="stats-grid">{[
      ["Words", counts.words], ["Characters", counts.characters], ["No spaces", counts.charactersNoSpaces], ["Sentences", counts.sentences],
    ].map(([label, amount]) => <div className="stat-tile" key={label}><strong>{amount}</strong><span>{label}</span></div>)}</div>
    <p className="helper-text">Estimated reading time: <strong>{counts.readingMinutes} min</strong> at 200 words per minute.</p>
    <button className="text-button" onClick={() => setText("")}><RefreshCw size={15} /> Clear text</button>
  </div>;
}

function CaseConverter() {
  const [text, setText] = useState("");
  const [output, setOutput] = useState("");
  const { copied, copy, copyError } = useCopy();
  const convert = (mode: string) => {
    const result = mode === "upper" ? text.toUpperCase()
      : mode === "lower" ? text.toLowerCase()
        : mode === "title" ? text.toLowerCase().replace(/(^|[\s([{'"“])([a-z])/g, (_, prefix: string, letter: string) => `${prefix}${letter.toUpperCase()}`)
          : text.toLowerCase().replace(/(^\s*[a-z]|[.!?]\s+[a-z])/g, (match) => match.toUpperCase());
    setOutput(result);
  };
  return <div className="tool-content">
    <label className="field-label">Text to convert<textarea className="tool-input text-area" value={text} onChange={(event) => setText(event.target.value)} placeholder="Paste or type something..." /></label>
    <div className="button-row case-actions">
      <button className="secondary-button" onClick={() => convert("upper")}>UPPERCASE</button>
      <button className="secondary-button" onClick={() => convert("lower")}>lowercase</button>
      <button className="secondary-button" onClick={() => convert("title")}>Title Case</button>
      <button className="secondary-button" onClick={() => convert("sentence")}>Sentence case</button>
    </div>
    <label className="field-label">Result<textarea className="tool-input text-area result-text" value={output} onChange={(event) => setOutput(event.target.value)} placeholder="Your converted text will appear here..." /></label>
    <div className="button-row"><button className="primary-button" disabled={!output} onClick={() => copy(output)}><Copy size={16} />{copied ? "Copied!" : "Copy result"}</button><button className="text-button" onClick={() => { setText(""); setOutput(""); }}>Clear all</button></div>
    {copyError && <p className="error-text">{copyError}</p>}
  </div>;
}

function PasswordGenerator() {
  const [length, setLength] = useState(16);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [uppercase, setUppercase] = useState(true);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { copied, copy, copyError } = useCopy();
  const alphabet = `abcdefghijklmnopqrstuvwxyz${uppercase ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ" : ""}${numbers ? "0123456789" : ""}${symbols ? "!@#$%^&*()-_=+[]{};:,.?" : ""}`;
  const strength = password.length >= 20 && numbers && symbols ? "Excellent" : password.length >= 14 && (numbers || symbols) ? "Strong" : password.length >= 10 ? "Good" : "Fair";

  const generate = () => {
    if (!window.crypto?.getRandomValues) { setError("Secure random generation is unavailable in this browser."); return; }
    const max = 256 - (256 % alphabet.length);
    const bytes = new Uint8Array(length * 3);
    let result = "";
    while (result.length < length) {
      window.crypto.getRandomValues(bytes);
      for (const byte of bytes) {
        if (byte < max) result += alphabet[byte % alphabet.length];
        if (result.length === length) break;
      }
    }
    setPassword(result);
    setError("");
  };

  return <div className="tool-content">
    <div className="password-output"><div><span>YOUR PASSWORD</span><strong>{password || "Click generate to create one"}</strong></div><button className="icon-button" disabled={!password} aria-label="Copy password" onClick={() => copy(password)}><Copy size={17} /></button></div>
    {password && <div className="strength-row"><span><ShieldCheck size={16} /> {strength} password</span><div className="strength-meter"><i className={strength.toLowerCase()} /></div></div>}
    <label className="field-label range-label">Length <strong>{length}</strong><input type="range" min="8" max="64" value={length} onChange={(event) => setLength(Number(event.target.value))} /></label>
    <div className="check-options">
      <label><input type="checkbox" checked={uppercase} onChange={(event) => setUppercase(event.target.checked)} /> Uppercase letters</label>
      <label><input type="checkbox" checked={numbers} onChange={(event) => setNumbers(event.target.checked)} /> Numbers</label>
      <label><input type="checkbox" checked={symbols} onChange={(event) => setSymbols(event.target.checked)} /> Symbols</label>
    </div>
    {error && <p className="error-text">{error}</p>}
    <div className="button-row"><button className="primary-button" onClick={generate}><RefreshCw size={16} /> Generate password</button>{password && <button className="text-button" onClick={() => copy(password)}><Copy size={15} />{copied ? "Copied!" : "Copy"}</button>}</div>
    {copyError && <p className="error-text">{copyError}</p>}
    <p className="privacy-note"><ShieldCheck size={15} /> Generated in your browser. We never save or send your password.</p>
  </div>;
}

function QrGenerator() {
  const [kind, setKind] = useState<"text" | "url" | "wifi">("url");
  const [value, setValue] = useState("");
  const [ssid, setSsid] = useState("");
  const [wifiPassword, setWifiPassword] = useState("");
  const [security, setSecurity] = useState("WPA");
  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  const content = kind === "wifi"
    ? `WIFI:T:${security};S:${ssid.replace(/[\\;,":]/g, "\\$&")};P:${security === "nopass" ? "" : wifiPassword.replace(/[\\;,":]/g, "\\$&")};;`
    : value.trim();
  const generate = async () => {
    if (kind === "wifi" && !ssid.trim()) { setError("Enter the Wi-Fi network name."); return; }
    if (!content) { setError("Add some text before generating your QR code."); return; }
    if (kind === "url" && !/^https?:\/\//i.test(content)) { setError("Enter a complete URL starting with http:// or https://."); return; }
    try {
      const QRCode = (await import("qrcode")).default;
      setImage(await QRCode.toDataURL(content, { width: 280, margin: 2, errorCorrectionLevel: "M", color: { dark: "#0f172a", light: "#ffffff" } }));
      setError("");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not generate the QR code."); }
  };
  return <div className="tool-content">
    <div className="segmented-control compact"><button className={kind === "url" ? "selected" : ""} onClick={() => setKind("url")}>Website</button><button className={kind === "text" ? "selected" : ""} onClick={() => setKind("text")}>Text</button><button className={kind === "wifi" ? "selected" : ""} onClick={() => setKind("wifi")}>Wi-Fi</button></div>
    {kind === "wifi" ? <div className="field-grid">
      <label className="field-label">Network name<input className="tool-input" value={ssid} onChange={(event) => setSsid(event.target.value)} placeholder="Your Wi-Fi name" /></label>
      <label className="field-label">Password<input className="tool-input" value={wifiPassword} onChange={(event) => setWifiPassword(event.target.value)} placeholder="Network password" /></label>
      <label className="field-label">Security<select className="tool-input" value={security} onChange={(event) => setSecurity(event.target.value)}><option>WPA</option><option>WEP</option><option>nopass</option></select></label>
    </div> : <label className="field-label">{kind === "url" ? "Website URL" : "Your text"}<textarea className="tool-input text-area short-area" value={value} onChange={(event) => setValue(event.target.value)} placeholder={kind === "url" ? "https://example.com" : "Type anything you want to share"} /></label>}
    <button className="primary-button" onClick={generate}>Generate QR code</button>
    {error && <p className="error-text">{error}</p>}
    {image && <div className="qr-result"><Image src={image} alt="Generated QR code" width={200} height={200} unoptimized /><a className="secondary-button" href={image} download="my-micro-tools-qr.png"><Download size={16} /> Download PNG</a></div>}
  </div>;
}

export default function TextUtilityTool({ toolId }: { toolId: string }) {
  if (toolId === "word-counter") return <WordCounter />;
  if (toolId === "case-converter") return <CaseConverter />;
  if (toolId === "password-generator") return <PasswordGenerator />;
  return <QrGenerator />;
}
