export type ToolCategory = "Calculators" | "Converters" | "Text tools" | "Utilities" | "Image tools" | "PDF tools" | "Developer utilities";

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
  "Developer utilities",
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
  { id: "loan-emi-calculator", name: "Loan EMI Calculator", category: "Calculators", description: "Estimate monthly repayments and explore your amortization schedule.", icon: "landmark", color: "blue", keywords: ["loan", "emi", "interest", "repayment", "amortization"] },
  { id: "discount-calculator", name: "Discount Calculator", category: "Calculators", description: "Calculate savings from one or more successive discounts.", icon: "badge-percent", color: "emerald", keywords: ["sale", "price", "savings"] },
  { id: "vat-calculator", name: "VAT / Tax Calculator", category: "Calculators", description: "Add tax to a net amount or remove it from a gross amount.", icon: "receipt", color: "orange", keywords: ["vat", "tax", "gross", "net"] },
  { id: "interest-calculator", name: "Simple & Compound Interest", category: "Calculators", description: "Compare simple and compound interest over time.", icon: "chart", color: "violet", keywords: ["investment", "principal", "maturity"] },
  { id: "date-difference", name: "Date Difference Calculator", category: "Calculators", description: "Find the exact time between two calendar dates.", icon: "calendar", color: "pink", keywords: ["days", "weeks", "duration"] },
  { id: "area-converter", name: "Area Converter", category: "Converters", description: "Convert metric and imperial area measurements.", icon: "square", color: "cyan", keywords: ["acre", "hectare", "square foot"] },
  { id: "volume-converter", name: "Volume Converter", category: "Converters", description: "Convert liters, cubic units, and US or imperial measures.", icon: "beaker", color: "sky", keywords: ["gallon", "quart", "pint", "cup"] },
  { id: "speed-converter", name: "Speed Converter", category: "Converters", description: "Switch between road, nautical, and metric speeds.", icon: "gauge", color: "red", keywords: ["mph", "knots", "km/h"] },
  { id: "data-storage-converter", name: "Data Storage Converter", category: "Converters", description: "Compare decimal and binary data storage units.", icon: "hard-drive", color: "indigo", keywords: ["byte", "bit", "kibibyte", "megabyte"] },
  { id: "number-base-converter", name: "Number Base Converter", category: "Converters", description: "Convert large integers between binary, octal, decimal, and hex.", icon: "binary", color: "slate", keywords: ["binary", "hexadecimal", "octal", "bigint"] },
  { id: "duplicate-lines", name: "Remove Duplicate Lines", category: "Text tools", description: "Keep the first occurrence of each line in your text.", icon: "list-filter", color: "purple", keywords: ["deduplicate", "unique", "multiline"] },
  { id: "find-replace", name: "Text Find & Replace", category: "Text tools", description: "Find text, replace matches, and preview the changes.", icon: "replace", color: "blue", keywords: ["search", "replace", "match"] },
  { id: "text-sorter", name: "Text Sorter", category: "Text tools", description: "Sort lines alphabetically with flexible options.", icon: "arrow-down-wide-narrow", color: "teal", keywords: ["alphabetical", "ascending", "descending"] },
  { id: "lorem-ipsum", name: "Lorem Ipsum Generator", category: "Text tools", description: "Generate placeholder words, sentences, or paragraphs.", icon: "text", color: "amber", keywords: ["dummy text", "placeholder", "copy"] },
  { id: "image-compressor", name: "Image Compressor", category: "Image tools", description: "Shrink image files with an adjustable quality setting.", icon: "minimize", color: "emerald", keywords: ["compress", "quality", "file size", "optimize"] },
  { id: "image-format-converter", name: "Image Format Converter", category: "Image tools", description: "Convert images between JPG, PNG, and WebP formats.", icon: "images", color: "violet", keywords: ["convert", "webp", "jpeg", "transparency"] },
  { id: "color-picker", name: "Color Picker & Converter", category: "Image tools", description: "Pick a color and copy its HEX, RGB, HSL, or complement.", icon: "palette", color: "pink", keywords: ["hex", "rgb", "hsl", "complementary"] },
  { id: "json-formatter", name: "JSON Formatter & Validator", category: "Developer utilities", description: "Validate, pretty-print, or minify JSON with useful errors.", icon: "braces", color: "amber", keywords: ["json", "format", "pretty", "minify", "validate"] },
  { id: "base64-converter", name: "Base64 Encoder / Decoder", category: "Developer utilities", description: "Encode or decode Unicode text with Base64.", icon: "binary", color: "cyan", keywords: ["encode", "decode", "unicode"] },
  { id: "url-converter", name: "URL Encoder / Decoder", category: "Developer utilities", description: "Safely encode or decode URLs and URL components.", icon: "link", color: "sky", keywords: ["percent encoding", "uri", "component"] },
];
