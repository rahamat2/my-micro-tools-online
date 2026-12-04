"use client";

import { useMemo, useState } from "react";
import {
  calculateBmi,
  calculatePercentage,
  convertTemperature,
  convertUnit,
  evaluateExpression,
  getAge,
  lengthUnits,
  percentageChange,
  percentageDifference,
  weightUnits,
} from "@/lib/calculations";
import { ArrowDownUp, Copy, Delete, RotateCcw } from "lucide-react";

type Props = { toolId: string };
const inputClass = "tool-input";

function Field({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <label className="field-label">{label}<input className={inputClass} {...props} /></label>;
}

function SelectField({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return <label className="field-label">{label}<select className={inputClass} value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option}>{option}</option>)}</select></label>;
}

function Result({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return <div className="result-box"><span>{label}</span><strong>{value}</strong>{detail && <small>{detail}</small>}</div>;
}

function BasicCalculator() {
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const keys = ["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "-", "0", ".", "%", "+", "(", ")", "⌫", "="];

  const press = (key: string) => {
    setError("");
    if (key === "⌫") setExpression((value) => value.slice(0, -1));
    else if (key === "=") {
      try {
        const answer = evaluateExpression(expression);
        const formatted = Number(answer.toPrecision(12)).toString();
        setResult(formatted);
        setHistory((items) => [`${expression} = ${formatted}`, ...items].slice(0, 5));
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : "Could not calculate that expression.");
      }
    } else setExpression((value) => value + key);
  };

  return <div className="tool-content">
    <div className="calculator-display">
      <div className="display-tools"><span>Expression</span><button className="text-button" onClick={() => { setExpression(""); setResult(""); setError(""); }}><RotateCcw size={14} /> Clear</button></div>
      <input aria-label="Calculator expression" className="display-input" value={expression} onChange={(event) => setExpression(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") press("="); }} placeholder="0" />
      <div className="display-result">{error ? <span className="error-text">{error}</span> : result ? `= ${result}` : "Ready when you are"}</div>
    </div>
    <div className="calc-keys">{keys.map((key) => <button key={key} className={`calc-key ${["÷", "×", "-", "+", "=", "%"].includes(key) ? "calc-accent" : ""} ${key === "=" ? "calc-equals" : ""}`} onClick={() => press(key)} aria-label={key === "⌫" ? "Delete last character" : key}>{key === "⌫" ? <Delete size={18} /> : key}</button>)}</div>
    {history.length > 0 && <div className="history-list"><p className="eyebrow">RECENT CALCULATIONS</p>{history.map((item, index) => <div key={`${item}-${index}`}>{item}</div>)}</div>}
  </div>;
}

function PercentageCalculator() {
  const [mode, setMode] = useState<"of" | "difference" | "change">("of");
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");
  const [increase, setIncrease] = useState(true);
  const a = Number(first);
  const b = Number(second);
  const result = useMemo(() => {
    if (!first || !second || !Number.isFinite(a) || !Number.isFinite(b)) return null;
    if (mode === "of") return calculatePercentage(a, b);
    if (mode === "difference") return percentageDifference(a, b);
    return percentageChange(a, b, increase);
  }, [a, b, first, increase, mode, second]);

  return <div className="tool-content">
    <div className="segmented-control" role="tablist" aria-label="Percentage calculation type">
      {[["of", "% of a number"], ["difference", "Difference"], ["change", "Increase / decrease"]].map(([value, label]) => <button key={value} role="tab" aria-selected={mode === value} className={mode === value ? "selected" : ""} onClick={() => setMode(value as typeof mode)}>{label}</button>)}
    </div>
    <div className="field-grid">
      {mode === "of" ? <>
        <Field label="What is the percentage?" type="number" min="0" value={second} onChange={(e) => setSecond(e.target.value)} placeholder="e.g. 20" />
        <Field label="% of this number" type="number" value={first} onChange={(e) => setFirst(e.target.value)} placeholder="e.g. 150" />
      </> : mode === "difference" ? <>
        <Field label="First value" type="number" value={first} onChange={(e) => setFirst(e.target.value)} placeholder="e.g. 80" />
        <Field label="Second value" type="number" value={second} onChange={(e) => setSecond(e.target.value)} placeholder="e.g. 100" />
      </> : <>
        <Field label="Starting value" type="number" value={first} onChange={(e) => setFirst(e.target.value)} placeholder="e.g. 100" />
        <Field label="Percentage" type="number" min="0" value={second} onChange={(e) => setSecond(e.target.value)} placeholder="e.g. 15" />
      </>}
    </div>
    {mode === "change" && <div className="segmented-control compact"><button className={increase ? "selected" : ""} onClick={() => setIncrease(true)}>Increase</button><button className={!increase ? "selected" : ""} onClick={() => setIncrease(false)}>Decrease</button></div>}
    <Result label={mode === "of" ? "Calculated amount" : mode === "difference" ? "Percentage difference" : "New value"} value={result === null ? "—" : `${result.toLocaleString(undefined, { maximumFractionDigits: 4 })}${mode === "difference" ? "%" : ""}`} detail={result === null ? "Enter both values to see your result" : undefined} />
  </div>;
}

function AgeCalculator() {
  const [date, setDate] = useState("");
  const [result, setResult] = useState<ReturnType<typeof getAge> | null>(null);
  const [error, setError] = useState("");
  const calculate = () => {
    try { setResult(getAge(new Date(`${date}T00:00:00`))); setError(""); }
    catch (reason) { setResult(null); setError(reason instanceof Error ? reason.message : "Enter a valid birth date."); }
  };
  return <div className="tool-content">
    <div className="field-grid one-column"><Field label="Your date of birth" type="date" max={new Date().toISOString().slice(0, 10)} value={date} onChange={(e) => setDate(e.target.value)} /></div>
    <button className="primary-button" onClick={calculate}>Calculate my age</button>
    {error && <p className="error-text">{error}</p>}
    {result && <><div className="age-result"><div><strong>{result.years}</strong><span>years</span></div><div><strong>{result.months}</strong><span>months</span></div><div><strong>{result.days}</strong><span>days</span></div></div><Result label="Next birthday" value={`${result.daysUntilBirthday} days to go`} /></>}
  </div>;
}

function BmiCalculator() {
  const [unit, setUnit] = useState<"metric" | "imperial">("metric");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const value = Number(weight);
  const heightValue = Number(height);
  const bmi = weight && height && value > 0 && heightValue > 0
    ? calculateBmi(unit === "metric" ? value : value * 0.45359237, unit === "metric" ? heightValue / 100 : heightValue * 0.0254)
    : null;
  const category = bmi === null ? "" : bmi < 18.5 ? "Underweight" : bmi < 25 ? "Healthy range" : bmi < 30 ? "Overweight" : "Obesity range";
  return <div className="tool-content">
    <div className="segmented-control compact"><button className={unit === "metric" ? "selected" : ""} onClick={() => setUnit("metric")}>Metric</button><button className={unit === "imperial" ? "selected" : ""} onClick={() => setUnit("imperial")}>Imperial</button></div>
    <div className="field-grid">
      <Field label={`Weight (${unit === "metric" ? "kg" : "lb"})`} type="number" min="0" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder={unit === "metric" ? "e.g. 68" : "e.g. 150"} />
      <Field label={`Height (${unit === "metric" ? "cm" : "in"})`} type="number" min="0" value={height} onChange={(e) => setHeight(e.target.value)} placeholder={unit === "metric" ? "e.g. 172" : "e.g. 68"} />
    </div>
    {bmi !== null && <Result label="Your BMI" value={bmi.toFixed(1)} detail={category} />}
    <p className="helper-text">BMI is a general screening measure and is not a substitute for professional medical advice.</p>
  </div>;
}

function UnitConverter({ type }: { type: "length" | "weight" | "temperature" }) {
  const units = type === "length" ? Object.keys(lengthUnits) : type === "weight" ? Object.keys(weightUnits) : ["°C", "°F", "K"];
  const [from, setFrom] = useState(units[0]);
  const [to, setTo] = useState(units[1]);
  const [value, setValue] = useState("1");
  const [copyError, setCopyError] = useState("");
  const output = useMemo(() => {
    if (!value || !Number.isFinite(Number(value))) return "";
    try {
      const converted = type === "length" ? convertUnit(Number(value), from, to, lengthUnits)
        : type === "weight" ? convertUnit(Number(value), from, to, weightUnits)
          : convertTemperature(Number(value), from, to);
      return Number(converted.toPrecision(10)).toLocaleString(undefined, { maximumSignificantDigits: 8 });
    } catch { return "Invalid"; }
  }, [from, to, type, value]);
  const swap = () => { setFrom(to); setTo(from); };
  const copy = async () => {
    if (!output || output === "Invalid") return;
    try { await navigator.clipboard.writeText(output); setCopyError(""); }
    catch { setCopyError("Clipboard access is unavailable in this browser."); }
  };
  return <div className="tool-content">
    <div className="converter-grid">
      <Field label="Value" type="number" value={value} onChange={(e) => setValue(e.target.value)} />
      <SelectField label="From" value={from} options={units} onChange={setFrom} />
      <button className="swap-button" aria-label="Swap units" onClick={swap}><ArrowDownUp size={18} /></button>
      <SelectField label="To" value={to} options={units} onChange={setTo} />
    </div>
    <div className="conversion-result"><div><span>RESULT</span><strong>{output || "—"}</strong><small>{to}</small></div><button className="icon-button" aria-label="Copy result" onClick={copy} disabled={!output || output === "Invalid"}><Copy size={17} /></button></div>
    {copyError && <p className="error-text">{copyError}</p>}
  </div>;
}

export default function CalculatorTool({ toolId }: Props) {
  if (toolId === "basic-calculator") return <BasicCalculator />;
  if (toolId === "percentage-calculator") return <PercentageCalculator />;
  if (toolId === "age-calculator") return <AgeCalculator />;
  if (toolId === "bmi-calculator") return <BmiCalculator />;
  if (toolId === "length-converter") return <UnitConverter type="length" />;
  if (toolId === "weight-converter") return <UnitConverter type="weight" />;
  return <UnitConverter type="temperature" />;
}
