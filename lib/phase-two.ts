export type UnitTable = Record<string, number>;

export const areaUnits: UnitTable = {
  "m²": 1,
  "km²": 1_000_000,
  "ft²": 0.09290304,
  "yd²": 0.83612736,
  acre: 4046.8564224,
  hectare: 10_000,
};

export const volumeUnits: UnitTable = {
  mL: 0.001,
  L: 1,
  "m³": 1000,
  "US gal": 3.785411784,
  "US qt": 0.946352946,
  "US pt": 0.473176473,
  "US cup": 0.2365882365,
  "Imp gal": 4.54609,
  "Imp qt": 1.1365225,
  "Imp pt": 0.56826125,
};

export const speedUnits: UnitTable = {
  "km/h": 1,
  mph: 1.609344,
  "m/s": 3.6,
  knot: 1.852,
};

export const dataUnits: UnitTable = {
  bit: 1,
  Byte: 8,
  KB: 8_000,
  MB: 8_000_000,
  GB: 8_000_000_000,
  TB: 8_000_000_000_000,
  KiB: 8_192,
  MiB: 8_388_608,
  GiB: 8_589_934_592,
  TiB: 8_796_093_022_208,
};

export function convertUnitValue(value: number, from: string, to: string, units: UnitTable): number {
  if (!Number.isFinite(value) || !(from in units) || !(to in units)) {
    throw new Error("Enter a valid value and choose supported units.");
  }
  const converted = value * units[from] / units[to];
  if (!Number.isFinite(converted)) throw new Error("The converted value is outside the supported numeric range.");
  return converted;
}

export type AmortizationRow = {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
};

export function calculateLoan(amount: number, annualRate: number, months: number) {
  if (!Number.isFinite(amount) || !Number.isFinite(annualRate) || !Number.isInteger(months) || amount <= 0 || annualRate < 0 || months < 1 || months > 1200) {
    throw new Error("Enter a loan amount above zero, a non-negative rate, and a term of 1–1,200 months.");
  }
  const monthlyRate = annualRate / 1200;
  const emi = monthlyRate === 0
    ? amount / months
    : amount * monthlyRate / -Math.expm1(-months * Math.log1p(monthlyRate));
  if (!Number.isFinite(emi)) throw new Error("These loan values are too large to calculate.");
  let balance = amount;
  let totalInterest = 0;
  const schedule: AmortizationRow[] = [];
  for (let month = 1; month <= months; month++) {
    const interest = balance * monthlyRate;
    const principal = month === months ? balance : Math.min(balance, emi - interest);
    balance = Math.max(0, balance - principal);
    totalInterest += interest;
    schedule.push({ month, payment: principal + interest, principal, interest, balance });
  }
  return { emi, totalInterest, totalPayment: amount + totalInterest, schedule };
}

export function calculateDiscount(price: number, discounts: number[]) {
  if (!Number.isFinite(price) || price < 0 || discounts.length === 0 || discounts.some((rate) => !Number.isFinite(rate) || rate < 0 || rate > 100)) {
    throw new Error("Enter a non-negative price and discount percentages between 0 and 100.");
  }
  const finalPrice = discounts.reduce((current, rate) => current * (1 - rate / 100), price);
  return { finalPrice, discountAmount: price - finalPrice };
}

export function calculateTax(amount: number, rate: number, mode: "add" | "remove") {
  if (!Number.isFinite(amount) || !Number.isFinite(rate) || amount < 0 || rate < 0 || rate > 1000) {
    throw new Error("Enter a non-negative amount and a tax rate between 0 and 1,000%.");
  }
  const net = mode === "add" ? amount : amount / (1 + rate / 100);
  const gross = mode === "add" ? amount * (1 + rate / 100) : amount;
  const tax = gross - net;
  if (![net, tax, gross].every(Number.isFinite)) throw new Error("These tax values are too large to calculate.");
  return { net, tax, gross };
}

export function calculateInterest(principal: number, annualRate: number, years: number, frequency: number) {
  if (![principal, annualRate, years, frequency].every(Number.isFinite) || principal < 0 || annualRate < 0 || years < 0 || frequency < 1 || !Number.isInteger(frequency) || frequency > 365) {
    throw new Error("Use non-negative principal, rate, and duration, with a compounding frequency of 1–365.");
  }
  const simpleInterest = principal * annualRate / 100 * years;
  const compoundAmount = principal * (1 + annualRate / (100 * frequency)) ** (frequency * years);
  const simpleAmount = principal + simpleInterest;
  const compoundInterest = compoundAmount - principal;
  if (![simpleInterest, simpleAmount, compoundInterest, compoundAmount].every(Number.isFinite)) {
    throw new Error("These interest values are too large to calculate.");
  }
  return { simpleInterest, simpleAmount, compoundInterest, compoundAmount };
}

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function dateOrdinal(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
}

export function calculateDateDifference(start: Date, end: Date, inclusive = false) {
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime())) throw new Error("Choose two valid dates.");
  const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  if (endDay < startDay) throw new Error("The end date must be on or after the start date.");
  const totalDays = dateOrdinal(endDay) - dateOrdinal(startDay) + (inclusive ? 1 : 0);

  let years = endDay.getFullYear() - startDay.getFullYear();
  let yearAnchor = new Date(startDay.getFullYear() + years, startDay.getMonth(), Math.min(startDay.getDate(), daysInMonth(startDay.getFullYear() + years, startDay.getMonth())));
  if (yearAnchor > endDay) {
    years--;
    yearAnchor = new Date(startDay.getFullYear() + years, startDay.getMonth(), Math.min(startDay.getDate(), daysInMonth(startDay.getFullYear() + years, startDay.getMonth())));
  }
  let months = (endDay.getFullYear() - yearAnchor.getFullYear()) * 12 + endDay.getMonth() - yearAnchor.getMonth();
  let monthAnchor = new Date(yearAnchor.getFullYear(), yearAnchor.getMonth() + months, Math.min(yearAnchor.getDate(), daysInMonth(yearAnchor.getFullYear(), yearAnchor.getMonth() + months)));
  if (monthAnchor > endDay) {
    months--;
    monthAnchor = new Date(yearAnchor.getFullYear(), yearAnchor.getMonth() + months, Math.min(yearAnchor.getDate(), daysInMonth(yearAnchor.getFullYear(), yearAnchor.getMonth() + months)));
  }
  const days = dateOrdinal(endDay) - dateOrdinal(monthAnchor);
  return { years, months, days, totalDays, weeks: Math.floor(totalDays / 7), remainingDays: totalDays % 7 };
}

export function convertBaseInteger(value: string, from: number, to: number) {
  if (![2, 8, 10, 16].includes(from) || ![2, 8, 10, 16].includes(to)) throw new Error("Choose binary, octal, decimal, or hexadecimal.");
  const trimmed = value.trim();
  const prefix = trimmed.match(/^0([xob])/i)?.[1]?.toLowerCase();
  const prefixBase = prefix === "b" ? 2 : prefix === "o" ? 8 : prefix === "x" ? 16 : null;
  if (prefixBase !== null && prefixBase !== from) throw new Error(`The prefix does not match the selected base-${from} input.`);
  const normalized = prefixBase === from ? trimmed.slice(2) : trimmed;
  if (normalized.length > 10_000) throw new Error("Limit base conversion inputs to 10,000 digits.");
  const valid = from === 2 ? /^[01]+$/.test(normalized)
    : from === 8 ? /^[0-7]+$/.test(normalized)
      : from === 10 ? /^\d+$/.test(normalized)
        : /^[\da-f]+$/i.test(normalized);
  if (!normalized || !valid) throw new Error(`Enter a valid base-${from} integer.`);
  let result = BigInt(0);
  for (const digit of normalized.toLowerCase()) {
    const digitValue = digit >= "0" && digit <= "9" ? digit.charCodeAt(0) - 48 : digit.charCodeAt(0) - 87;
    result = result * BigInt(from) + BigInt(digitValue);
  }
  return result.toString(to).toUpperCase();
}

export function removeDuplicateLines(text: string, caseSensitive = true) {
  const seen = new Set<string>();
  return text.split(/\r?\n/).filter((line) => {
    const key = caseSensitive ? line : line.toLocaleLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).join("\n");
}

export function replaceText(text: string, search: string, replacement: string, all: boolean, caseSensitive: boolean) {
  if (!search) throw new Error("Enter text to find.");
  let count = 0;
  const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const expression = new RegExp(escaped, caseSensitive ? (all ? "g" : "") : (all ? "gi" : "i"));
  const output = text.replace(expression, () => { count++; return replacement; });
  return { output, count };
}

export function sortLines(text: string, ascending = true, caseSensitive = false, removeEmpty = false) {
  const lines = text.split(/\r?\n/).filter((line) => !removeEmpty || line.trim() !== "");
  return lines.sort((first, second) => {
    const a = caseSensitive ? first : first.toLocaleLowerCase();
    const b = caseSensitive ? second : second.toLocaleLowerCase();
    return (a < b ? -1 : a > b ? 1 : 0) * (ascending ? 1 : -1);
  }).join("\n");
}

export function encodeBase64(value: string) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  }
  return btoa(binary);
}

export function decodeBase64(value: string) {
  const normalized = value.replace(/\s/g, "");
  if (!normalized || !/^[A-Za-z0-9+/]*={0,2}$/.test(normalized) || normalized.length % 4 === 1) {
    throw new Error("Enter a valid Base64 string.");
  }
  const binary = atob(normalized);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

export function encodeUrl(value: string, component: boolean) {
  return component ? encodeURIComponent(value) : encodeURI(value);
}

export function decodeUrl(value: string, component: boolean) {
  try { return component ? decodeURIComponent(value) : decodeURI(value); }
  catch { throw new Error("The encoded text contains an invalid URL escape sequence."); }
}

export type RgbColor = { r: number; g: number; b: number };

export function parseHexColor(hex: string): RgbColor {
  const normalized = hex.trim().replace(/^#/, "");
  const expanded = normalized.length === 3 ? normalized.split("").map((part) => part + part).join("") : normalized;
  if (!/^[\da-f]{6}$/i.test(expanded)) throw new Error("Enter a 3- or 6-digit HEX color.");
  return {
    r: Number.parseInt(expanded.slice(0, 2), 16),
    g: Number.parseInt(expanded.slice(2, 4), 16),
    b: Number.parseInt(expanded.slice(4, 6), 16),
  };
}

export function rgbToHsl({ r, g, b }: RgbColor) {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const difference = max - min;
  const lightness = (max + min) / 2;
  let hue = 0;
  let saturation = 0;
  if (difference) {
    saturation = difference / (1 - Math.abs(2 * lightness - 1));
    if (max === red) hue = ((green - blue) / difference) % 6;
    else if (max === green) hue = (blue - red) / difference + 2;
    else hue = (red - green) / difference + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }
  return { h: Math.round(hue), s: Math.round(saturation * 100), l: Math.round(lightness * 100) };
}

export function rgbToHex({ r, g, b }: RgbColor) {
  return `#${[r, g, b].map((channel) => Math.round(channel).toString(16).padStart(2, "0")).join("")}`;
}

export function complementaryColor(color: RgbColor): RgbColor {
  return { r: 255 - color.r, g: 255 - color.g, b: 255 - color.b };
}

export function formatJson(source: string, minify = false) {
  const parsed: unknown = JSON.parse(source);
  return JSON.stringify(parsed, null, minify ? undefined : 2);
}

const loremWords = "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat".split(" ");

export function generateLorem(kind: "paragraphs" | "sentences" | "words", quantity: number) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) throw new Error("Choose a quantity between 1 and 100.");
  const sentence = (offset: number, length = 18) => Array.from({ length }, (_, index) => loremWords[(offset + index) % loremWords.length]).join(" ").replace(/^./, (letter) => letter.toUpperCase()) + ".";
  if (kind === "words") return Array.from({ length: quantity }, (_, index) => loremWords[index % loremWords.length]).join(" ");
  if (kind === "sentences") return Array.from({ length: quantity }, (_, index) => sentence(index * 3)).join(" ");
  return Array.from({ length: quantity }, (_, paragraph) => Array.from({ length: 4 }, (_, index) => sentence(paragraph * 5 + index * 4)).join(" ")).join("\n\n");
}
