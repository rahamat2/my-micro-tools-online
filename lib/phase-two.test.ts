import { describe, expect, it } from "vitest";
import {
  areaUnits,
  calculateDateDifference,
  calculateDiscount,
  calculateInterest,
  calculateLoan,
  calculateTax,
  complementaryColor,
  convertBaseInteger,
  convertUnitValue,
  dataUnits,
  decodeBase64,
  decodeUrl,
  encodeBase64,
  encodeUrl,
  formatJson,
  generateLorem,
  parseHexColor,
  removeDuplicateLines,
  replaceText,
  rgbToHex,
  rgbToHsl,
  sortLines,
  speedUnits,
  volumeUnits,
} from "./phase-two";
import { tools } from "./tools";

describe("phase two calculator tools", () => {
  it("calculates an EMI schedule, including zero-interest loans", () => {
    const loan = calculateLoan(12000, 0, 12);
    expect(loan.emi).toBe(1000);
    expect(loan.totalInterest).toBe(0);
    expect(loan.schedule).toHaveLength(12);
    expect(loan.schedule[11].balance).toBe(0);
    expect(calculateLoan(100000, 12, 12).totalInterest).toBeGreaterThan(0);
    expect(calculateLoan(1000, 0.000000000001, 12).emi).toBeCloseTo(1000 / 12, 8);
    expect(() => calculateLoan(0, 5, 12)).toThrow();
  });

  it("applies successive discounts and adds or removes tax", () => {
    expect(calculateDiscount(100, [20, 10])).toMatchObject({ finalPrice: 72, discountAmount: 28 });
    expect(calculateTax(100, 15, "add")).toMatchObject({ net: 100 });
    expect(calculateTax(100, 15, "add").tax).toBeCloseTo(15);
    expect(calculateTax(100, 15, "add").gross).toBeCloseTo(115);
    expect(calculateTax(115, 15, "remove").net).toBeCloseTo(100);
    expect(calculateTax(115, 15, "remove").tax).toBeCloseTo(15);
    expect(() => calculateDiscount(100, [101])).toThrow();
  });

  it("calculates simple and compound interest with selectable frequency", () => {
    const result = calculateInterest(1000, 10, 2, 1);
    expect(result.simpleInterest).toBe(200);
    expect(result.simpleAmount).toBe(1200);
    expect(result.compoundAmount).toBeCloseTo(1210);
    expect(calculateInterest(1000, 0, 2, 12).compoundAmount).toBe(1000);
    expect(() => calculateInterest(1000, 5, 2, 0)).toThrow();
  });

  it("computes calendar date parts and inclusive day counts", () => {
    const start = new Date(2024, 0, 31);
    const end = new Date(2024, 2, 1);
    expect(calculateDateDifference(start, end)).toMatchObject({ years: 0, months: 1, days: 1, totalDays: 30, weeks: 4, remainingDays: 2 });
    expect(calculateDateDifference(start, end, true).totalDays).toBe(31);
    expect(() => calculateDateDifference(end, start)).toThrow();
  });
});

describe("phase two converter tools", () => {
  it("converts area, US/imperial volume, speed, and decimal/binary data units", () => {
    expect(convertUnitValue(1, "km²", "m²", areaUnits)).toBe(1_000_000);
    expect(convertUnitValue(1, "US gal", "Imp gal", volumeUnits)).toBeCloseTo(0.832674, 5);
    expect(convertUnitValue(100, "km/h", "m/s", speedUnits)).toBeCloseTo(27.7778, 3);
    expect(convertUnitValue(1, "KiB", "Byte", dataUnits)).toBe(1024);
    expect(convertUnitValue(1, "KB", "Byte", dataUnits)).toBe(1000);
    expect(() => convertUnitValue(Infinity, "m²", "ft²", areaUnits)).toThrow();
  });

  it("converts arbitrary-size base integers without losing precision", () => {
    const large = "123456789012345678901234567890";
    expect(convertBaseInteger(convertBaseInteger(large, 10, 16), 16, 10)).toBe(large);
    expect(convertBaseInteger("0b101101", 2, 8)).toBe("55");
    expect(() => convertBaseInteger("102", 2, 10)).toThrow("base-2");
    expect(() => convertBaseInteger("0b101", 10, 2)).toThrow("prefix does not match");
    expect(() => convertBaseInteger("1".repeat(10_001), 10, 2)).toThrow("10,000 digits");
  });
});

describe("phase two text and developer tools", () => {
  it("removes duplicates in original order with selectable case sensitivity", () => {
    expect(removeDuplicateLines("pear\nApple\npear\napple")).toBe("pear\nApple\napple");
    expect(removeDuplicateLines("pear\nPear\npear", false)).toBe("pear");
  });

  it("finds and replaces once or globally with case options", () => {
    expect(replaceText("Cat cat CAT", "cat", "dog", false, false)).toEqual({ output: "dog cat CAT", count: 1 });
    expect(replaceText("Cat cat CAT", "cat", "dog", true, false)).toEqual({ output: "dog dog dog", count: 3 });
    expect(() => replaceText("text", "", "x", true, true)).toThrow();
  });

  it("sorts text, removes empty lines, and generates bounded Lorem Ipsum", () => {
    expect(sortLines("banana\n\nApple\ncherry", true, false, true)).toBe("Apple\nbanana\ncherry");
    expect(sortLines("b\na", false)).toBe("b\na");
    expect(generateLorem("words", 5).split(" ")).toHaveLength(5);
    expect(generateLorem("sentences", 2).match(/\./g)).toHaveLength(2);
    expect(generateLorem("paragraphs", 2).split("\n\n")).toHaveLength(2);
    expect(() => generateLorem("words", 101)).toThrow();
  });

  it("formats JSON and encodes Unicode in Base64 and URLs", () => {
    expect(formatJson('{"a":1}')).toBe('{\n  "a": 1\n}');
    expect(formatJson('{"a":1}', true)).toBe('{"a":1}');
    expect(() => formatJson("{bad")).toThrow();
    expect(decodeBase64(encodeBase64("Hello 🌍 — こんにちは"))).toBe("Hello 🌍 — こんにちは");
    expect(() => decodeBase64("%%%")).toThrow();
    expect(decodeUrl(encodeUrl("こんにちは world", true), true)).toBe("こんにちは world");
    expect(() => decodeUrl("%GG", true)).toThrow("invalid URL escape");
  });
});

describe("phase two image color tools", () => {
  it("parses and converts HEX, RGB, HSL, and complementary colors", () => {
    const rgb = parseHexColor("#f0a");
    expect(rgb).toEqual({ r: 255, g: 0, b: 170 });
    expect(rgbToHex(rgb)).toBe("#ff00aa");
    expect(rgbToHsl({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 100, l: 50 });
    expect(complementaryColor({ r: 255, g: 0, b: 0 })).toEqual({ r: 0, g: 255, b: 255 });
    expect(() => parseHexColor("#xyz")).toThrow();
  });
});

describe("tool directory", () => {
  it("contains exactly 35 unique tools, including all 20 phase two tools", () => {
    expect(tools).toHaveLength(35);
    expect(new Set(tools.map((tool) => tool.id)).size).toBe(35);
    expect(tools.filter((tool) => tool.id !== "basic-calculator" && ![
      "percentage-calculator", "age-calculator", "bmi-calculator", "length-converter",
      "weight-converter", "temperature-converter", "word-counter", "case-converter",
      "qr-generator", "password-generator", "image-resizer", "jpg-to-pdf", "merge-pdf", "split-pdf",
    ].includes(tool.id))).toHaveLength(20);
  });
});
