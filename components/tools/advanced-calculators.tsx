"use client";

import { useMemo, useState } from "react";
import { Copy, RotateCcw } from "lucide-react";
import { calculateDateDifference, calculateDiscount, calculateInterest, calculateLoan, calculateTax } from "@/lib/phase-two";

function NumberField({ label, value, onChange, min = "0", step = "any" }: { label: string; value: string; onChange: (value: string) => void; min?: string; step?: string }) {
  return <label className="field-label">{label}<input className="tool-input" type="number" min={min} step={step} value={value} onChange={(event) => onChange(event.target.value)} /></label>;
}

function useCopyResult() {
  const [notice, setNotice] = useState("");
  const copy = async (value: string) => {
    try { await navigator.clipboard.writeText(value); setNotice("Copied to clipboard."); }
    catch { setNotice("Clipboard access is unavailable in this browser."); }
    window.setTimeout(() => setNotice(""), 2200);
  };
  return { notice, copy };
}

function formatMoney(value: number) {
  return value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function LoanEmiCalculator() {
  const [amount, setAmount] = useState("250000");
  const [rate, setRate] = useState("8.5");
  const [years, setYears] = useState("20");
  const [error, setError] = useState("");
  const { notice, copy } = useCopyResult();
  const result = useMemo(() => {
    try {
      if (amount === "" || rate === "" || years === "") return null;
      return calculateLoan(Number(amount), Number(rate), Math.round(Number(years) * 12));
    } catch { return null; }
  }, [amount, rate, years]);
  const submit = () => {
    try {
      calculateLoan(Number(amount), Number(rate), Math.round(Number(years) * 12));
      if (amount === "" || rate === "" || years === "") throw new Error("Enter all values.");
      setError("");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Check the loan details."); }
  };
  const chartRows = result?.schedule.filter((_, index) => index % Math.max(1, Math.floor(result.schedule.length / 30)) === 0) || [];
  const points = chartRows.map((row, index) => `${chartRows.length <= 1 ? 0 : index * 300 / (chartRows.length - 1)},${100 - row.balance / Number(amount) * 100}`).join(" ");
  const summary = result ? `Monthly EMI: ${formatMoney(result.emi)}\nTotal interest: ${formatMoney(result.totalInterest)}\nTotal payment: ${formatMoney(result.totalPayment)}` : "";
  return <div className="tool-content">
    <div className="field-grid">
      <NumberField label="Loan amount" value={amount} onChange={setAmount} min="0.01" />
      <NumberField label="Annual interest rate (%)" value={rate} onChange={setRate} min="0" />
      <NumberField label="Tenure (years)" value={years} onChange={setYears} min="0.0834" step="0.1" />
    </div>
    <button className="primary-button" onClick={submit}><RotateCcw size={15} /> Update repayment plan</button>
    {error && <p className="error-text">{error}</p>}
    {result && <>
      <div className="stats-grid three-stats">
        <div className="stat-tile"><span>MONTHLY EMI</span><strong>{formatMoney(result.emi)}</strong></div>
        <div className="stat-tile"><span>TOTAL INTEREST</span><strong>{formatMoney(result.totalInterest)}</strong></div>
        <div className="stat-tile"><span>TOTAL PAYMENT</span><strong>{formatMoney(result.totalPayment)}</strong></div>
      </div>
      <div className="repayment-chart">
        <div className="chart-heading"><div><strong>Principal repaid</strong><span>Balance reduction over time</span></div><button className="icon-button" aria-label="Copy repayment summary" onClick={() => copy(summary)}><Copy size={16} /></button></div>
        <svg viewBox="0 0 300 110" role="img" aria-label="Loan principal repayment chart" preserveAspectRatio="none">
          <defs><linearGradient id="repayment-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#4f46e5" stopOpacity=".22" /><stop offset="100%" stopColor="#4f46e5" stopOpacity="0" /></linearGradient></defs>
          <polygon points={`0,100 ${points} 300,100`} fill="url(#repayment-fill)" />
          <polyline points={points} fill="none" stroke="#4f46e5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="chart-axis"><span>Month 1</span><span>Month {result.schedule.length}</span></div>
      </div>
      <details className="schedule-details"><summary>View amortization schedule <span>{result.schedule.length} months</span></summary><div className="table-scroll"><table><thead><tr><th>Month</th><th>Payment</th><th>Principal</th><th>Interest</th><th>Balance</th></tr></thead><tbody>{result.schedule.slice(0, 60).map((row) => <tr key={row.month}><td>{row.month}</td><td>{formatMoney(row.payment)}</td><td>{formatMoney(row.principal)}</td><td>{formatMoney(row.interest)}</td><td>{formatMoney(row.balance)}</td></tr>)}</tbody></table>{result.schedule.length > 60 && <small>Showing the first 60 of {result.schedule.length} monthly payments.</small>}</div></details>
      <button className="text-button" onClick={() => copy(summary)}><Copy size={14} /> Copy summary</button>
    </>}
    {notice && <p className="success-text">{notice}</p>}
  </div>;
}

function DiscountCalculator() {
  const [price, setPrice] = useState("100");
  const [discounts, setDiscounts] = useState(["20", "10"]);
  const [validationError, setValidationError] = useState("");
  const result = useMemo(() => {
    try { return price !== "" && discounts.every((value) => value !== "") ? calculateDiscount(Number(price), discounts.map(Number)) : null; }
    catch { return null; }
  }, [discounts, price]);
  const validate = () => {
    if (price === "" || discounts.some((value) => value === "")) { setValidationError("Enter a price and each discount percentage."); return; }
    try { calculateDiscount(Number(price), discounts.map(Number)); setValidationError(""); }
    catch (reason) { setValidationError(reason instanceof Error ? reason.message : "Check the price and discount percentages."); }
  };
  const updateDiscount = (index: number, value: string) => setDiscounts((current) => current.map((item, currentIndex) => currentIndex === index ? value : item));
  const addDiscount = () => setDiscounts((current) => current.length < 5 ? [...current, ""] : current);
  return <div className="tool-content">
    <NumberField label="Original price" value={price} onChange={(value) => { setPrice(value); setValidationError(""); }} />
    {discounts.map((discount, index) => <div className="discount-row" key={index}><NumberField label={`Discount ${index + 1} (%)`} value={discount} onChange={(value) => { updateDiscount(index, value); setValidationError(""); }} min="0" />{discounts.length > 1 && <button className="text-button" aria-label={`Remove discount ${index + 1}`} onClick={() => setDiscounts((current) => current.filter((_, item) => item !== index))}>Remove</button>}</div>)}
    {discounts.length < 5 && <button className="secondary-button" onClick={addDiscount}>Add another discount</button>}
    <button className="primary-button" onClick={validate}>Calculate discount</button>
    {result ? <div className="stats-grid"><div className="stat-tile"><span>YOU SAVE</span><strong>{formatMoney(result.discountAmount)}</strong></div><div className="stat-tile"><span>FINAL PRICE</span><strong>{formatMoney(result.finalPrice)}</strong></div></div> : <p className="helper-text">Enter a price and discount percentages from 0 to 100.</p>}
    {validationError && <p className="error-text">{validationError}</p>}
  </div>;
}

function VatCalculator() {
  const [amount, setAmount] = useState("100");
  const [rate, setRate] = useState("15");
  const [mode, setMode] = useState<"add" | "remove">("add");
  const result = useMemo(() => {
    if (amount === "" || rate === "") return null;
    try { return calculateTax(Number(amount), Number(rate), mode); } catch { return null; }
  }, [amount, mode, rate]);
  const validationError = useMemo(() => {
    if (amount === "" || rate === "") return "";
    try { calculateTax(Number(amount), Number(rate), mode); return ""; }
    catch (reason) { return reason instanceof Error ? reason.message : "Check the amount and tax rate."; }
  }, [amount, mode, rate]);
  return <div className="tool-content">
    <div className="segmented-control compact"><button className={mode === "add" ? "selected" : ""} onClick={() => setMode("add")}>Add tax</button><button className={mode === "remove" ? "selected" : ""} onClick={() => setMode("remove")}>Remove tax</button></div>
    <div className="field-grid"><NumberField label={mode === "add" ? "Net amount" : "Gross amount"} value={amount} onChange={setAmount} /><NumberField label="Tax rate (%)" value={rate} onChange={setRate} min="0" /></div>
    {result && <div className="stats-grid three-stats"><div className="stat-tile"><span>NET</span><strong>{formatMoney(result.net)}</strong></div><div className="stat-tile"><span>TAX</span><strong>{formatMoney(result.tax)}</strong></div><div className="stat-tile"><span>GROSS</span><strong>{formatMoney(result.gross)}</strong></div></div>}
    {validationError && <p className="error-text">{validationError}</p>}
  </div>;
}

function InterestCalculator() {
  const [principal, setPrincipal] = useState("10000");
  const [rate, setRate] = useState("5");
  const [years, setYears] = useState("5");
  const [frequency, setFrequency] = useState("12");
  const result = useMemo(() => {
    if ([principal, rate, years, frequency].some((value) => value === "")) return null;
    try { return calculateInterest(Number(principal), Number(rate), Number(years), Number(frequency)); } catch { return null; }
  }, [frequency, principal, rate, years]);
  const validationError = useMemo(() => {
    if ([principal, rate, years, frequency].some((value) => value === "")) return "";
    try { calculateInterest(Number(principal), Number(rate), Number(years), Number(frequency)); return ""; }
    catch (reason) { return reason instanceof Error ? reason.message : "Check the investment details."; }
  }, [frequency, principal, rate, years]);
  return <div className="tool-content">
    <div className="field-grid"><NumberField label="Principal" value={principal} onChange={setPrincipal} /><NumberField label="Annual interest rate (%)" value={rate} onChange={setRate} min="0" /><NumberField label="Duration (years)" value={years} onChange={setYears} min="0" step="0.1" />
      <label className="field-label">Compound frequency<select className="tool-input" value={frequency} onChange={(event) => setFrequency(event.target.value)}><option value="1">Annually</option><option value="2">Semi-annually</option><option value="4">Quarterly</option><option value="12">Monthly</option><option value="365">Daily</option></select></label>
    </div>
    {result && <div className="stats-grid"><div className="stat-tile"><span>SIMPLE INTEREST</span><strong>{formatMoney(result.simpleInterest)}</strong><small>Amount: {formatMoney(result.simpleAmount)}</small></div><div className="stat-tile"><span>COMPOUND INTEREST</span><strong>{formatMoney(result.compoundInterest)}</strong><small>Maturity: {formatMoney(result.compoundAmount)}</small></div></div>}
    {validationError && <p className="error-text">{validationError}</p>}
  </div>;
}

function DateDifference() {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [inclusive, setInclusive] = useState(false);
  const [error, setError] = useState("");
  const result = useMemo(() => {
    if (!start || !end) return null;
    try { return calculateDateDifference(new Date(`${start}T00:00:00`), new Date(`${end}T00:00:00`), inclusive); }
    catch { return null; }
  }, [end, inclusive, start]);
  const calculate = () => {
    try {
      calculateDateDifference(new Date(`${start}T00:00:00`), new Date(`${end}T00:00:00`), inclusive);
      setError("");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Choose valid dates."); }
  };
  return <div className="tool-content">
    <div className="field-grid"><label className="field-label">Start date<input className="tool-input" type="date" value={start} onChange={(event) => setStart(event.target.value)} /></label><label className="field-label">End date<input className="tool-input" type="date" value={end} onChange={(event) => setEnd(event.target.value)} /></label></div>
    <label className="check-label"><input type="checkbox" checked={inclusive} onChange={(event) => setInclusive(event.target.checked)} /> Count both start and end dates</label>
    <button className="primary-button" onClick={calculate}><RotateCcw size={15} /> Calculate difference</button>
    {error && <p className="error-text">{error}</p>}
    {result && <><div className="age-result"><div><strong>{result.years}</strong><span>years</span></div><div><strong>{result.months}</strong><span>months</span></div><div><strong>{result.days}</strong><span>days</span></div></div><div className="result-box"><span>Total duration</span><strong>{result.totalDays.toLocaleString()} days</strong><small>{result.weeks} weeks and {result.remainingDays} days</small></div></>}
  </div>;
}

export default function AdvancedCalculatorTool({ toolId }: { toolId: string }) {
  if (toolId === "loan-emi-calculator") return <LoanEmiCalculator />;
  if (toolId === "discount-calculator") return <DiscountCalculator />;
  if (toolId === "vat-calculator") return <VatCalculator />;
  if (toolId === "interest-calculator") return <InterestCalculator />;
  return <DateDifference />;
}
