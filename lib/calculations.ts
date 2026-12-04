export type UnitMap = Record<string, number>;

export const lengthUnits: UnitMap = {
  mm: 0.001,
  cm: 0.01,
  m: 1,
  km: 1000,
  inch: 0.0254,
  foot: 0.3048,
  yard: 0.9144,
  mile: 1609.344,
};

export const weightUnits: UnitMap = {
  mg: 0.000001,
  g: 0.001,
  kg: 1,
  ton: 1000,
  oz: 0.028349523125,
  lb: 0.45359237,
};

export function convertUnit(value: number, from: string, to: string, units: UnitMap): number {
  if (!Number.isFinite(value) || !units[from] || !units[to]) {
    throw new Error("Enter a valid value and choose supported units.");
  }
  return (value * units[from]) / units[to];
}

export function convertTemperature(value: number, from: string, to: string): number {
  if (!Number.isFinite(value)) throw new Error("Enter a valid temperature.");
  const celsius =
    from === "°C" ? value : from === "°F" ? ((value - 32) * 5) / 9 : value - 273.15;
  if (celsius < -273.15) throw new Error("Temperature cannot be below absolute zero.");
  const result =
    to === "°C" ? celsius : to === "°F" ? (celsius * 9) / 5 + 32 : celsius + 273.15;
  if (to === "K" && result < 0) throw new Error("Temperature cannot be below absolute zero.");
  return result;
}

export function calculatePercentage(amount: number, percentage: number): number {
  if (![amount, percentage].every(Number.isFinite)) throw new Error("Enter valid numbers.");
  return (amount * percentage) / 100;
}

export function percentageDifference(first: number, second: number): number {
  if (![first, second].every(Number.isFinite)) throw new Error("Enter valid numbers.");
  const average = (Math.abs(first) + Math.abs(second)) / 2;
  if (average === 0) return 0;
  return (Math.abs(second - first) / average) * 100;
}

export function percentageChange(amount: number, percentage: number, increase: boolean): number {
  if (![amount, percentage].every(Number.isFinite)) throw new Error("Enter valid numbers.");
  return amount * (1 + (increase ? 1 : -1) * percentage / 100);
}

export function getAge(birthDate: Date, today = new Date()) {
  if (Number.isNaN(birthDate.getTime()) || birthDate > today) {
    throw new Error("Choose a valid date in the past.");
  }

  let years = today.getFullYear() - birthDate.getFullYear();
  let months = today.getMonth() - birthDate.getMonth();
  let days = today.getDate() - birthDate.getDate();
  if (days < 0) {
    months -= 1;
    days += new Date(today.getFullYear(), today.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const nextBirthday = new Date(today.getFullYear(), birthDate.getMonth(), birthDate.getDate());
  nextBirthday.setHours(0, 0, 0, 0);
  const normalizedToday = new Date(today);
  normalizedToday.setHours(0, 0, 0, 0);
  if (nextBirthday < normalizedToday) nextBirthday.setFullYear(today.getFullYear() + 1);
  const daysUntilBirthday = Math.ceil((nextBirthday.getTime() - normalizedToday.getTime()) / 86400000);
  return { years, months, days, daysUntilBirthday };
}

export function calculateBmi(weightKg: number, heightM: number): number {
  if (!Number.isFinite(weightKg) || !Number.isFinite(heightM) || weightKg <= 0 || heightM <= 0) {
    throw new Error("Weight and height must be greater than zero.");
  }
  return weightKg / (heightM * heightM);
}

export function evaluateExpression(source: string): number {
  const input = source.replace(/[×x]/g, "*").replace(/÷/g, "/").replace(/\s/g, "");
  if (!input || !/^[\d.+\-*/%()]+$/.test(input)) throw new Error("Enter a valid calculation.");
  let index = 0;

  const parsePrimary = (): number => {
    if (input[index] === "+" || input[index] === "-") {
      const sign = input[index++] === "-" ? -1 : 1;
      return sign * parsePrimary();
    }
    let value: number;
    if (input[index] === "(") {
      index++;
      value = parseSum();
      if (input[index++] !== ")") throw new Error("Check your parentheses.");
    } else {
      const match = input.slice(index).match(/^(?:\d+\.?\d*|\.\d+)/);
      if (!match) throw new Error("Enter a valid calculation.");
      value = Number(match[0]);
      index += match[0].length;
    }
    while (input[index] === "%") {
      value /= 100;
      index++;
    }
    return value;
  };

  const parseProduct = (): number => {
    let value = parsePrimary();
    while (input[index] === "*" || input[index] === "/") {
      const operator = input[index++];
      const next = parsePrimary();
      if (operator === "/" && next === 0) throw new Error("Cannot divide by zero.");
      value = operator === "*" ? value * next : value / next;
    }
    return value;
  };

  const parseSum = (): number => {
    let value = parseProduct();
    while (input[index] === "+" || input[index] === "-") {
      const operator = input[index++];
      const next = parseProduct();
      value = operator === "+" ? value + next : value - next;
    }
    return value;
  };

  const result = parseSum();
  if (index !== input.length || !Number.isFinite(result)) throw new Error("Enter a valid calculation.");
  return result;
}

export function countText(text: string) {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const sentences = (text.match(/[.!?]+(?=\s|$)/g) || []).length;
  return {
    words,
    characters: text.length,
    charactersNoSpaces: text.replace(/\s/g, "").length,
    sentences,
    readingMinutes: words ? Math.max(1, Math.ceil(words / 200)) : 0,
  };
}
