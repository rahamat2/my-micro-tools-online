import { describe, expect, it } from "vitest";
import {
  calculateBmi,
  calculatePercentage,
  countText,
  convertTemperature,
  convertUnit,
  evaluateExpression,
  getAge,
  lengthUnits,
  percentageChange,
  percentageDifference,
  weightUnits,
} from "./calculations";

describe("calculations", () => {
  it("evaluates arithmetic with precedence, decimals, parentheses, and percent", () => {
    expect(evaluateExpression("2 + 3 * 4")).toBe(14);
    expect(evaluateExpression("(2 + 3) * 4")).toBe(20);
    expect(evaluateExpression("12.5% * 80")).toBe(10);
    expect(() => evaluateExpression("3 / 0")).toThrow("Cannot divide by zero");
    expect(() => evaluateExpression("2 +")).toThrow();
  });

  it("calculates percentage amounts, differences, and changes", () => {
    expect(calculatePercentage(150, 20)).toBe(30);
    expect(percentageDifference(80, 100)).toBeCloseTo(22.2222, 3);
    expect(percentageChange(100, 15, true)).toBeCloseTo(115);
    expect(percentageChange(100, 15, false)).toBeCloseTo(85);
  });

  it("converts unit families and rejects unsupported values", () => {
    expect(convertUnit(1, "km", "m", lengthUnits)).toBe(1000);
    expect(convertUnit(1, "kg", "lb", weightUnits)).toBeCloseTo(2.20462, 4);
    expect(() => convertUnit(Infinity, "m", "cm", lengthUnits)).toThrow();
  });

  it("converts temperatures and guards absolute zero", () => {
    expect(convertTemperature(32, "°F", "°C")).toBeCloseTo(0);
    expect(convertTemperature(0, "°C", "K")).toBeCloseTo(273.15);
    expect(() => convertTemperature(-1, "K", "°C")).toThrow("absolute zero");
  });

  it("calculates BMI and date-based age details", () => {
    expect(calculateBmi(68, 1.7)).toBeCloseTo(23.5294, 3);
    expect(() => calculateBmi(0, 1.7)).toThrow();
    expect(getAge(new Date(2000, 0, 15), new Date(2024, 2, 20))).toMatchObject({
      years: 24,
      months: 2,
      days: 5,
      daysUntilBirthday: 301,
    });
  });

  it("counts empty and populated text without counting whitespace as words", () => {
    expect(countText("")).toMatchObject({ words: 0, characters: 0, sentences: 0, readingMinutes: 0 });
    expect(countText("One small step. Two big ideas!")).toMatchObject({
      words: 6,
      characters: 30,
      charactersNoSpaces: 25,
      sentences: 2,
      readingMinutes: 1,
    });
  });
});
