export type ToolCategory = "Calculators" | "Converters" | "Text tools" | "Utilities" | "Image tools" | "PDF tools";

export type ToolDefinition = {
  id: string;
  name: string;
  category: ToolCategory;
  description: string;
  icon: string;
  color: string;
  keywords: string[];
};

export const categories: ToolCategory[] = [
  "Calculators",
  "Converters",
  "Text tools",
  "Utilities",
  "Image tools",
  "PDF tools",
];

export const tools: ToolDefinition[] = [
  { id: "basic-calculator", name: "Basic Calculator", category: "Calculators", description: "Quick, accurate everyday calculations.", icon: "calculator", color: "violet", keywords: ["math", "arithmetic", "percentage"] },
  { id: "percentage-calculator", name: "Percentage Calculator", category: "Calculators", description: "Work out percentages and changes with ease.", icon: "percent", color: "blue", keywords: ["percent", "increase", "decrease"] },
  { id: "age-calculator", name: "Age Calculator", category: "Calculators", description: "See your exact age and when your birthday is.", icon: "cake", color: "pink", keywords: ["birthday", "date", "years"] },
  { id: "bmi-calculator", name: "BMI Calculator", category: "Calculators", description: "Check your body mass index in seconds.", icon: "heart", color: "rose", keywords: ["health", "weight", "height"] },
  { id: "length-converter", name: "Length Converter", category: "Converters", description: "Convert between metric and imperial lengths.", icon: "ruler", color: "cyan", keywords: ["distance", "mm", "miles"] },
  { id: "weight-converter", name: "Weight Converter", category: "Converters", description: "Switch between common weight units.", icon: "weight", color: "orange", keywords: ["mass", "kg", "pounds"] },
  { id: "temperature-converter", name: "Temperature Converter", category: "Converters", description: "Convert Celsius, Fahrenheit, and Kelvin.", icon: "thermometer", color: "red", keywords: ["celsius", "fahrenheit", "kelvin"] },
  { id: "word-counter", name: "Word Counter", category: "Text tools", description: "Count words, characters, and reading time.", icon: "file-text", color: "indigo", keywords: ["writing", "sentences", "characters"] },
  { id: "case-converter", name: "Case Converter", category: "Text tools", description: "Transform text into the case you need.", icon: "case", color: "purple", keywords: ["uppercase", "lowercase", "title"] },
  { id: "qr-generator", name: "QR Code Generator", category: "Utilities", description: "Make a shareable QR code for anything.", icon: "qr", color: "slate", keywords: ["wifi", "url", "barcode"] },
  { id: "password-generator", name: "Password Generator", category: "Utilities", description: "Create a strong, private password locally.", icon: "shield", color: "emerald", keywords: ["secure", "random", "password"] },
  { id: "image-resizer", name: "Image Resizer", category: "Image tools", description: "Resize images right in your browser.", icon: "image", color: "sky", keywords: ["photo", "jpg", "png", "webp"] },
  { id: "jpg-to-pdf", name: "JPG to PDF", category: "PDF tools", description: "Turn a set of images into one PDF.", icon: "file-image", color: "amber", keywords: ["convert", "image", "document"] },
  { id: "merge-pdf", name: "Merge PDF", category: "PDF tools", description: "Combine multiple PDFs into one file.", icon: "files", color: "rose", keywords: ["combine", "join", "documents"] },
  { id: "split-pdf", name: "Split PDF", category: "PDF tools", description: "Extract just the pages you need.", icon: "scissors", color: "teal", keywords: ["extract", "pages", "range"] },
];
