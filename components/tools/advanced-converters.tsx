"use client";

import { useMemo, useState } from "react";
import { ArrowDownUp, Copy } from "lucide-react";
import { areaUnits, convertBaseInteger, convertUnitValue, dataUnits, speedUnits, volumeUnits } from "@/lib/phase-two";

const tables = {
  "area-converter": areaUnits,
  "volume-converter": volumeUnits,
  "speed-converter": speedUnits,
  "data-storage-converter": dataUnits,
} as const;

const labels: Record<keyof typeof tables, string> = {
  "area-converter": "Area",
  "volume-converter": "Volume",
  "speed-converter": "Speed",
  "data-storage-converter": "Data size",
};

function UnitConverter({ toolId }: { toolId: keyof typeof tables }) {
  const units = Object.keys(tables[toolId]);
  const [value, setValue] = useState("1");
  const [from, setFrom] = useState(units[0]);
  const [to, setTo] = useState(units[1]);
  const [copyError, setCopyError] = useState("");
  const result = useMemo(() => {
    if (!value || !Number.isFinite(Number(value))) return "";
    return convertUnitValue(Number(value), from, to, tables[toolId]);
  }, [from, to, toolId, value]);
  const formatted = result === "" ? "" : Number(result.toPrecision(10)).toLocaleString(undefined, { maximumSignificantDigits: 9 });
  const copy = async () => {
    if (!formatted) return;
    try { await navigator.clipboard.writeText(formatted); setCopyError(""); }
    catch { setCopyError("Clipboard access is unavailable in this browser."); }
  };
  return <div className="tool-content">
    <div className="converter-grid">
      <label className="field-label">Value<input className="tool-input" type="number" value={value} onChange={(event) => setValue(event.target.value)} /></label>
      <label className="field-label">From<select className="tool-input" value={from} onChange={(event) => setFrom(event.target.value)}>{units.map((unit) => <option key={unit}>{unit}</option>)}</select></label>
      <button className="swap-button" aria-label="Swap units" onClick={() => { setFrom(to); setTo(from); }}><ArrowDownUp size={18} /></button>
      <label className="field-label">To<select className="tool-input" value={to} onChange={(event) => setTo(event.target.value)}>{units.map((unit) => <option key={unit}>{unit}</option>)}</select></label>
    </div>
    <div className="conversion-result"><div><span>{labels[toolId].toUpperCase()} RESULT</span><strong>{formatted || "—"}</strong><small>{to}</small></div><button className="icon-button" disabled={!formatted} onClick={copy} aria-label="Copy converted value"><Copy size={16} /></button></div>
    {toolId === "volume-converter" && <p className="helper-text">US customary units (US gal, qt, pt, cup) and imperial units (Imp gal, qt, pt) use separate standards.</p>}
    {toolId === "data-storage-converter" && <p className="helper-text">KB, MB, GB, and TB use decimal multiples (1,000). KiB, MiB, GiB, and TiB use binary multiples (1,024).</p>}
    {copyError && <p className="error-text">{copyError}</p>}
  </div>;
}

function NumberBaseConverter() {
  const bases = [{ label: "Binary (base 2)", value: 2 }, { label: "Octal (base 8)", value: 8 }, { label: "Decimal (base 10)", value: 10 }, { label: "Hexadecimal (base 16)", value: 16 }];
  const [value, setValue] = useState("255");
  const [from, setFrom] = useState(10);
  const [error, setError] = useState("");
  const [copyError, setCopyError] = useState("");
  const output = useMemo(() => {
    if (!value.trim()) return "";
    try { return convertBaseInteger(value, from, 2); } catch { return ""; }
  }, [from, value]);
  const converted = output ? [2, 8, 10, 16].map((base) => ({ base, value: convertBaseInteger(value, from, base) })) : [];
  const validate = () => {
    try { convertBaseInteger(value, from, 10); setError(""); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Enter a valid integer for the selected base."); }
  };
  const copy = async (result: string) => {
    try { await navigator.clipboard.writeText(result); setCopyError(""); }
    catch { setCopyError("Clipboard access is unavailable in this browser."); }
  };
  return <div className="tool-content">
    <div className="field-grid">
      <label className="field-label">Number<input className="tool-input" value={value} onChange={(event) => { setValue(event.target.value); setError(""); }} placeholder="Enter an integer" /></label>
      <label className="field-label">Input base<select className="tool-input" value={from} onChange={(event) => { setFrom(Number(event.target.value)); setError(""); }}>{bases.map((base) => <option key={base.value} value={base.value}>{base.label}</option>)}</select></label>
    </div>
    {converted.length > 0 ? <div className="base-results">{converted.map(({ base, value: result }) => <div className="base-result" key={base}><div><span>{bases.find((item) => item.value === base)?.label}</span><strong>{result}</strong></div><button className="icon-button" onClick={() => copy(result)} aria-label={`Copy base ${base} result`}><Copy size={15} /></button></div>)}</div> : <p className="helper-text">Enter digits valid for the selected input base.</p>}
    <button className="primary-button" onClick={validate}>Validate input</button>
    {error && <p className="error-text">{error}</p>}
    {copyError && <p className="error-text">{copyError}</p>}
    <p className="helper-text">Uses BigInt, so large integer values are supported without precision loss.</p>
  </div>;
}

export default function AdvancedConverterTool({ toolId }: { toolId: string }) {
  if (toolId === "number-base-converter") return <NumberBaseConverter />;
  return <UnitConverter toolId={toolId as keyof typeof tables} />;
}
