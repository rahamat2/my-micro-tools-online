"use client";

import { useMemo, useState } from "react";
import { Copy, Download, RefreshCw } from "lucide-react";
import { decodeBase64, decodeUrl, encodeBase64, encodeUrl, formatJson as formatJsonText, generateLorem, removeDuplicateLines, replaceText, sortLines } from "@/lib/phase-two";

function useCopy() {
  const [message, setMessage] = useState("");
  const copy = async (value: string) => {
    try { await navigator.clipboard.writeText(value); setMessage("Copied to clipboard."); }
    catch { setMessage("Clipboard access is unavailable in this browser."); }
    window.setTimeout(() => setMessage(""), 2000);
  };
  return { message, copy };
}

function downloadText(text: string, name: string, type = "text/plain;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function TextArea({ label, value, onChange, placeholder, readOnly = false }: { label: string; value: string; onChange: (value: string) => void; placeholder: string; readOnly?: boolean }) {
  return <label className="field-label">{label}<textarea className="tool-input text-area" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} readOnly={readOnly} /></label>;
}

function DuplicateLines() {
  const [text, setText] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(true);
  const result = useMemo(() => removeDuplicateLines(text, caseSensitive), [caseSensitive, text]);
  const { message, copy } = useCopy();
  const removed = text ? text.split(/\r?\n/).length - (result ? result.split("\n").length : 0) : 0;
  return <div className="tool-content">
    <TextArea label="Lines to clean up" value={text} onChange={setText} placeholder={"Paste one item per line...\npear\napple\npear"} />
    <label className="check-label"><input type="checkbox" checked={caseSensitive} onChange={(event) => setCaseSensitive(event.target.checked)} /> Case-sensitive matching</label>
    <div className="text-output-label"><strong>Unique lines</strong><span>{removed} duplicate {removed === 1 ? "line" : "lines"} removed</span></div>
    <textarea className="tool-input text-area result-text" aria-label="Unique lines result" value={result} readOnly placeholder="Your deduplicated lines will appear here..." />
    <div className="button-row"><button className="primary-button" disabled={!result} onClick={() => copy(result)}><Copy size={15} /> Copy result</button><button className="secondary-button" disabled={!result} onClick={() => downloadText(result, "unique-lines.txt")}><Download size={15} /> Download</button><button className="text-button" onClick={() => setText("")}><RefreshCw size={14} /> Reset</button></div>
    {message && <p className="success-text">{message}</p>}
  </div>;
}

function FindReplace() {
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [replacement, setReplacement] = useState("");
  const [all, setAll] = useState(true);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [error, setError] = useState("");
  const { message, copy } = useCopy();
  const result = useMemo(() => {
    if (!text || !search) return { output: text, count: 0 };
    try { return replaceText(text, search, replacement, all, caseSensitive); }
    catch { return { output: text, count: 0 }; }
  }, [all, caseSensitive, replacement, search, text]);
  const apply = () => {
    if (!search) { setError("Enter text to find."); return; }
    if (!result.count) { setError("No matching text was found."); return; }
    setText(result.output);
    setError("");
  };
  const highlighted = useMemo(() => {
    if (!search || !text) return [text];
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const expression = new RegExp(`(${escaped})`, caseSensitive ? "g" : "gi");
    return text.split(expression);
  }, [caseSensitive, search, text]);
  return <div className="tool-content">
    <TextArea label="Text" value={text} onChange={setText} placeholder="Paste or type the text to edit..." />
    <div className="field-grid"><label className="field-label">Find<input className="tool-input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Text to find" /></label><label className="field-label">Replace with<input className="tool-input" value={replacement} onChange={(event) => setReplacement(event.target.value)} placeholder="Replacement text" /></label></div>
    <div className="check-options"><label><input type="checkbox" checked={all} onChange={(event) => setAll(event.target.checked)} /> Replace all matches</label><label><input type="checkbox" checked={caseSensitive} onChange={(event) => setCaseSensitive(event.target.checked)} /> Case-sensitive</label></div>
    <div className="highlight-preview" aria-label="Search preview">{highlighted.map((part, index) => {
      const isMatch = search ? caseSensitive ? part === search : part.toLocaleLowerCase() === search.toLocaleLowerCase() : false;
      return isMatch ? <mark key={`${index}-${part}`}>{part}</mark> : <span key={`${index}-${part}`}>{part}</span>;
    })}</div>
    <div className="text-output-label"><strong>Preview</strong><span>{result.count} {result.count === 1 ? "replacement" : "replacements"}</span></div>
    <textarea className="tool-input text-area result-text" aria-label="Replacement preview" value={result.output} readOnly />
    <div className="button-row"><button className="primary-button" onClick={apply}>Apply replacement</button><button className="secondary-button" disabled={!result.output} onClick={() => copy(result.output)}><Copy size={15} /> Copy preview</button></div>
    {error && <p className="error-text">{error}</p>}{message && <p className="success-text">{message}</p>}
  </div>;
}

function TextSorter() {
  const [text, setText] = useState("");
  const [ascending, setAscending] = useState(true);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [removeEmpty, setRemoveEmpty] = useState(true);
  const result = useMemo(() => sortLines(text, ascending, caseSensitive, removeEmpty), [ascending, caseSensitive, removeEmpty, text]);
  const { message, copy } = useCopy();
  return <div className="tool-content">
    <TextArea label="Lines to sort" value={text} onChange={setText} placeholder={"Paste a list, one item per line...\nBanana\napple\nCherry"} />
    <div className="sort-options">
      <label className="field-label">Order<select className="tool-input" value={ascending ? "asc" : "desc"} onChange={(event) => setAscending(event.target.value === "asc")}><option value="asc">A → Z (ascending)</option><option value="desc">Z → A (descending)</option></select></label>
      <label className="check-label"><input type="checkbox" checked={caseSensitive} onChange={(event) => setCaseSensitive(event.target.checked)} /> Case-sensitive</label>
      <label className="check-label"><input type="checkbox" checked={removeEmpty} onChange={(event) => setRemoveEmpty(event.target.checked)} /> Remove empty lines</label>
    </div>
    <TextArea label="Sorted result" value={result} onChange={() => undefined} placeholder="Your sorted lines will appear here..." readOnly />
    <div className="button-row"><button className="primary-button" disabled={!result} onClick={() => copy(result)}><Copy size={15} /> Copy sorted text</button><button className="text-button" onClick={() => setText("")}><RefreshCw size={14} /> Reset</button></div>
    {message && <p className="success-text">{message}</p>}
  </div>;
}

function LoremGenerator() {
  const [kind, setKind] = useState<"paragraphs" | "sentences" | "words">("paragraphs");
  const [quantity, setQuantity] = useState("3");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const { message, copy } = useCopy();
  const generate = () => {
    const count = Number(quantity);
    if (!Number.isInteger(count) || count < 1 || count > 100) { setError("Choose a quantity between 1 and 100."); return; }
    try { setOutput(generateLorem(kind, count)); setError(""); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not generate placeholder text."); }
  };
  return <div className="tool-content">
    <div className="field-grid"><label className="field-label">Generate<select className="tool-input" value={kind} onChange={(event) => setKind(event.target.value as typeof kind)}><option value="paragraphs">Paragraphs</option><option value="sentences">Sentences</option><option value="words">Words</option></select></label><label className="field-label">Quantity<input className="tool-input" type="number" min="1" max="100" value={quantity} onChange={(event) => setQuantity(event.target.value)} /></label></div>
    <button className="primary-button" onClick={generate}>Generate placeholder text</button>
    {error && <p className="error-text">{error}</p>}
    <textarea className="tool-input text-area" aria-label="Generated Lorem Ipsum" value={output} onChange={(event) => setOutput(event.target.value)} placeholder="Your generated text will appear here..." />
    <div className="button-row"><button className="secondary-button" disabled={!output} onClick={() => copy(output)}><Copy size={15} /> Copy text</button><button className="secondary-button" disabled={!output} onClick={() => downloadText(output, "lorem-ipsum.txt")}><Download size={15} /> Download</button></div>
    {message && <p className="success-text">{message}</p>}
  </div>;
}

function JsonFormatter() {
  const [source, setSource] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [valid, setValid] = useState(false);
  const { message, copy } = useCopy();
  const format = (minify: boolean) => {
    try {
      setOutput(formatJsonText(source, minify));
      setError("");
      setValid(true);
    } catch (reason) {
      setOutput("");
      setValid(false);
      if (reason instanceof SyntaxError) {
        const location = reason.message.match(/(?:position|at position)\s+(\d+)/i);
        const position = location ? Number(location[1]) : -1;
        const before = position >= 0 ? source.slice(0, position) : "";
        const line = before ? before.split("\n").length : 1;
        const column = position >= 0 ? position - before.lastIndexOf("\n") : null;
        setError(`${reason.message}${column === null ? "" : ` (line ${line}, column ${column})`}`);
      } else setError("Could not parse JSON input.");
    }
  };
  return <div className="tool-content">
    <TextArea label="JSON input" value={source} onChange={(value) => { setSource(value); setValid(false); }} placeholder='{"name":"Ada","tools":["format","validate"]}' />
    <div className="button-row"><button className="primary-button" onClick={() => format(false)}>Format JSON</button><button className="secondary-button" onClick={() => format(true)}>Minify</button><button className="text-button" onClick={() => { setSource(""); setOutput(""); setError(""); setValid(false); }}><RefreshCw size={14} /> Reset</button></div>
    {valid && <p className="success-text">Valid JSON.</p>}{error && <p className="error-text">{error}</p>}
    <TextArea label="Output" value={output} onChange={setOutput} placeholder="Formatted JSON will appear here..." />
    <div className="button-row"><button className="secondary-button" disabled={!output} onClick={() => copy(output)}><Copy size={15} /> Copy output</button><button className="secondary-button" disabled={!output} onClick={() => downloadText(output, "formatted.json", "application/json;charset=utf-8")}><Download size={15} /> Download</button></div>
    {message && <p className="success-text">{message}</p>}
  </div>;
}

function Base64Converter() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const { message, copy } = useCopy();
  const convert = () => {
    try { setOutput(mode === "encode" ? encodeBase64(input) : decodeBase64(input)); setError(""); }
    catch (reason) { setOutput(""); setError(reason instanceof Error ? reason.message : "Could not convert this input."); }
  };
  return <div className="tool-content">
    <div className="segmented-control compact"><button className={mode === "encode" ? "selected" : ""} onClick={() => setMode("encode")}>Encode</button><button className={mode === "decode" ? "selected" : ""} onClick={() => setMode("decode")}>Decode</button></div>
    <TextArea label={mode === "encode" ? "Text to encode" : "Base64 to decode"} value={input} onChange={(value) => { setInput(value); setError(""); }} placeholder={mode === "encode" ? "Unicode is supported — try a greeting in any language." : "Paste a Base64 string..."} />
    <button className="primary-button" onClick={convert}>{mode === "encode" ? "Encode to Base64" : "Decode Base64"}</button>
    {error && <p className="error-text">{error}</p>}
    <TextArea label="Result" value={output} onChange={setOutput} placeholder="Result will appear here..." />
    <button className="secondary-button" disabled={!output} onClick={() => copy(output)}><Copy size={15} /> Copy result</button>
    {message && <p className="success-text">{message}</p>}
  </div>;
}

function UrlConverter() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [component, setComponent] = useState(true);
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const { message, copy } = useCopy();
  const convert = () => {
    try { setOutput(mode === "encode" ? encodeUrl(input, component) : decodeUrl(input, component)); setError(""); }
    catch (reason) { setOutput(""); setError(reason instanceof Error ? reason.message : "Could not convert this URL."); }
  };
  return <div className="tool-content">
    <div className="segmented-control compact"><button className={mode === "encode" ? "selected" : ""} onClick={() => setMode("encode")}>Encode</button><button className={mode === "decode" ? "selected" : ""} onClick={() => setMode("decode")}>Decode</button></div>
    <label className="check-label"><input type="checkbox" checked={component} onChange={(event) => setComponent(event.target.checked)} /> Encode/decode as a URL component (includes reserved characters)</label>
    <TextArea label="URL or text" value={input} onChange={(value) => { setInput(value); setError(""); }} placeholder={mode === "encode" ? "https://example.com/search?q=hello world" : "Paste percent-encoded text..."} />
    <button className="primary-button" onClick={convert}>{mode === "encode" ? "Encode" : "Decode"}</button>
    {error && <p className="error-text">{error}</p>}
    <TextArea label="Result" value={output} onChange={setOutput} placeholder="Result will appear here..." />
    <button className="secondary-button" disabled={!output} onClick={() => copy(output)}><Copy size={15} /> Copy result</button>
    {message && <p className="success-text">{message}</p>}
  </div>;
}

export default function TextDeveloperTool({ toolId }: { toolId: string }) {
  if (toolId === "duplicate-lines") return <DuplicateLines />;
  if (toolId === "find-replace") return <FindReplace />;
  if (toolId === "text-sorter") return <TextSorter />;
  if (toolId === "lorem-ipsum") return <LoremGenerator />;
  if (toolId === "json-formatter") return <JsonFormatter />;
  if (toolId === "base64-converter") return <Base64Converter />;
  return <UrlConverter />;
}
