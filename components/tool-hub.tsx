"use client";

import { AnimatePresence, motion } from "framer-motion";
import NextImage from "next/image";
import {
  ArrowDownWideNarrow, ArrowRight, ArrowUpRight, BadgePercent, Binary, Braces,
  Cake, Calculator, CalendarDays, CaseSensitive, Check, ChartNoAxesCombined,
  FileImage, FileText, Files, Gauge, HardDrive, Heart, Image as ImageIcon, Images,
  Landmark, Link, ListFilter, Minimize, Moon, Palette, Percent, QrCode, Receipt,
  Replace, Ruler, Scissors, Search, ShieldCheck, Sparkles, Square, Sun, Text,
  Thermometer, Weight, X, Beaker,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useLocalList } from "@/hooks/use-local-list";
import { categories, tools, type ToolDefinition } from "@/lib/tools";
import CalculatorTool from "@/components/tools/calculator-tools";
import FileTool from "@/components/tools/file-tools";
import TextUtilityTool from "@/components/tools/text-utility-tools";
import AdvancedCalculatorTool from "@/components/tools/advanced-calculators";
import AdvancedConverterTool from "@/components/tools/advanced-converters";
import TextDeveloperTool from "@/components/tools/text-developer-tools";
import ImageUtilityTool from "@/components/tools/image-utilities";

const iconMap = {
  calculator: Calculator,
  percent: Percent,
  cake: Cake,
  heart: Heart,
  ruler: Ruler,
  weight: Weight,
  thermometer: Thermometer,
  "file-text": FileText,
  case: CaseSensitive,
  qr: QrCode,
  shield: ShieldCheck,
  image: ImageIcon,
  "file-image": FileImage,
  files: Files,
  scissors: Scissors,
  landmark: Landmark,
  "badge-percent": BadgePercent,
  receipt: Receipt,
  chart: ChartNoAxesCombined,
  calendar: CalendarDays,
  square: Square,
  beaker: Beaker,
  gauge: Gauge,
  "hard-drive": HardDrive,
  binary: Binary,
  "list-filter": ListFilter,
  replace: Replace,
  "arrow-down-wide-narrow": ArrowDownWideNarrow,
  text: Text,
  minimize: Minimize,
  images: Images,
  palette: Palette,
  braces: Braces,
  link: Link,
};
const themeKey = "micro-tools-theme";
function subscribeTheme(callback: () => void) {
  const onStorage = (event: StorageEvent) => { if (event.key === themeKey || event.key === null) callback(); };
  const onPreference = (event: Event) => { if ((event as CustomEvent<string>).detail === themeKey) callback(); };
  window.addEventListener("storage", onStorage);
  window.addEventListener("micro-tools-preference", onPreference);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("micro-tools-preference", onPreference);
  };
}
function getThemeSnapshot() {
  try { return window.localStorage.getItem(themeKey) === "dark"; }
  catch (error) { console.warn("Could not read the theme preference.", error); return false; }
}

function ToolIcon({ tool, size = 21 }: { tool: ToolDefinition; size?: number }) {
  const Icon = iconMap[tool.icon as keyof typeof iconMap] || Sparkles;
  return <span className={`tool-icon icon-${tool.color}`}><Icon size={size} strokeWidth={1.8} /></span>;
}

function Workspace({ tool, onClose, onOpenTool }: { tool: ToolDefinition; onClose: () => void; onOpenTool: (tool: ToolDefinition) => void }) {
  const ToolComponent = ["basic-calculator", "percentage-calculator", "age-calculator", "bmi-calculator", "length-converter", "weight-converter", "temperature-converter"].includes(tool.id)
    ? CalculatorTool
    : ["word-counter", "case-converter", "qr-generator", "password-generator"].includes(tool.id)
      ? TextUtilityTool
      : ["loan-emi-calculator", "discount-calculator", "vat-calculator", "interest-calculator", "date-difference"].includes(tool.id)
        ? AdvancedCalculatorTool
        : ["area-converter", "volume-converter", "speed-converter", "data-storage-converter", "number-base-converter"].includes(tool.id)
          ? AdvancedConverterTool
          : ["duplicate-lines", "find-replace", "text-sorter", "lorem-ipsum", "json-formatter", "base64-converter", "url-converter"].includes(tool.id)
            ? TextDeveloperTool
            : ["image-compressor", "image-format-converter", "color-picker"].includes(tool.id)
              ? ImageUtilityTool
              : FileTool;
  const relatedTools = tools.filter((item) => item.category === tool.category && item.id !== tool.id).slice(0, 3);
  return <motion.section
    id="workspace"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.22 }}
    className="workspace-card"
    aria-labelledby="workspace-title"
  >
    <div className="workspace-heading">
      <div className="workspace-title-row"><ToolIcon tool={tool} size={22} /><div><span className="eyebrow">{tool.category}</span><h2 id="workspace-title">{tool.name}</h2></div></div>
      <button className="icon-button workspace-close" aria-label="Close tool workspace" onClick={onClose}><X size={19} /></button>
    </div>
    <p className="workspace-description">{tool.description}</p>
    <div className="workspace-body"><ToolComponent toolId={tool.id} /></div>
    {relatedTools.length > 0 && <div className="related-tools"><span className="eyebrow">RELATED TOOLS</span><div>{relatedTools.map((related) => <button key={related.id} onClick={() => onOpenTool(related)}><ToolIcon tool={related} size={16} /><span>{related.name}</span><ArrowRight size={14} /></button>)}</div></div>}
  </motion.section>;
}

function ToolCard({ tool, favorite, onFavorite, onOpen, compact = false }: { tool: ToolDefinition; favorite: boolean; onFavorite: () => void; onOpen: () => void; compact?: boolean }) {
  return <motion.article layout whileHover={{ y: -3 }} className={`tool-card ${compact ? "compact-card" : ""}`}>
    <div className="tool-card-top"><ToolIcon tool={tool} /><button className={`favorite-button ${favorite ? "is-favorite" : ""}`} onClick={onFavorite} aria-label={`${favorite ? "Remove" : "Add"} ${tool.name} ${favorite ? "from" : "to"} favorites`} aria-pressed={favorite}><Heart size={17} fill={favorite ? "currentColor" : "none"} /></button></div>
    <button className="card-open" onClick={onOpen} aria-label={`Open ${tool.name}`}><h3>{tool.name}</h3><span><ArrowUpRight size={16} /></span></button>
    <p>{tool.description}</p>
    {!compact && <div className="tool-card-bottom"><span>{tool.category}</span><button onClick={onOpen}>Open tool <ArrowRight size={14} /></button></div>}
  </motion.article>;
}

export default function ToolHub() {
  const favorites = useLocalList("micro-tools-favorites");
  const recent = useLocalList("micro-tools-recent");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All tools");
  const [activeTool, setActiveTool] = useState<ToolDefinition | null>(null);
  const [showFavorites, setShowFavorites] = useState(false);
  const darkMode = useSyncExternalStore(subscribeTheme, getThemeSnapshot, () => false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);
  const toggleTheme = () => {
    try {
      window.localStorage.setItem(themeKey, darkMode ? "light" : "dark");
      window.dispatchEvent(new CustomEvent("micro-tools-preference", { detail: themeKey }));
    } catch (error) { console.warn("Could not save the theme preference.", error); }
  };
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const openTool = (tool: ToolDefinition) => {
    setActiveTool(tool);
    recent.add(tool.id, 5);
    window.setTimeout(() => document.getElementById("workspace")?.scrollIntoView({ behavior: "smooth", block: "start" }), 40);
  };
  const filtered = useMemo(() => tools.filter((tool) => {
    const matchesCategory = category === "All tools" || tool.category === category;
    const term = query.trim().toLowerCase();
    const matchesQuery = !term || [tool.name, tool.description, tool.category, ...tool.keywords].some((item) => item.toLowerCase().includes(term));
    const matchesFavorites = !showFavorites || favorites.values.includes(tool.id);
    return matchesCategory && matchesQuery && matchesFavorites;
  }), [category, favorites.values, query, showFavorites]);
  const favoriteTools = favorites.values.map((id) => tools.find((tool) => tool.id === id)).filter((tool): tool is ToolDefinition => Boolean(tool));
  const recentTools = recent.values.map((id) => tools.find((tool) => tool.id === id)).filter((tool): tool is ToolDefinition => Boolean(tool));
  const categoryCounts = useMemo(() => Object.fromEntries(categories.map((item) => [item, tools.filter((tool) => tool.category === item).length])), []);

  return <div className="app-shell">
    <header className="site-header">
      <div className="header-inner">
        <a className="brand" href="#" aria-label="my micro tools online home"><NextImage className="brand-mark" src="/mto_brand_logo.png" alt="" width={31} height={31} priority /><span>my micro tools online</span></a>
        <nav className="desktop-nav" aria-label="Main navigation"><a href="#tools">Explore tools</a><a href="#favorites">Favorites</a><a href="#about">About</a></nav>
        <div className="header-actions"><button className="header-search" aria-label="Focus tool search" onClick={() => { searchRef.current?.focus(); window.scrollTo({ top: 0, behavior: "smooth" }); }}><Search size={16} /><span>Find a tool</span><kbd>⌘ K</kbd></button><button className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${darkMode ? "light" : "dark"} mode`}>{darkMode ? <Sun size={18} /> : <Moon size={18} />}</button></div>
      </div>
    </header>

    <main>
      <section className="hero-section">
        <div className="hero-decoration decor-one" /><div className="hero-decoration decor-two" />
        <div className="hero-content">
          <div className="hero-badge"><span /> Your everyday toolkit, reimagined</div>
          <h1>Every tool you need.<br /><span>One simple place.</span></h1>
          <p>Small Tools. Big Convenience. A thoughtful collection of free tools to make your day a little easier.</p>
          <div className="search-wrap"><Search size={21} /><input ref={searchRef} value={query} onChange={(event) => { setQuery(event.target.value); setShowFavorites(false); }} placeholder="What can we help you with?" aria-label="Search tools" /><kbd>⌘ K</kbd>{query && <button className="search-clear" onClick={() => setQuery("")} aria-label="Clear search"><X size={17} /></button>}</div>
          <div className="hero-meta"><span><Check size={15} /> Free forever</span><i /><span><ShieldCheck size={15} /> Private by design</span><i /><span>{tools.length} useful tools</span></div>
        </div>
      </section>

      <div className="main-container">
        <AnimatePresence mode="wait">{activeTool && <Workspace key={activeTool.id} tool={activeTool} onClose={() => setActiveTool(null)} onOpenTool={openTool} />}</AnimatePresence>

        {!query && !showFavorites && recentTools.length > 0 && <section className="quick-section" aria-labelledby="recent-heading"><div className="section-heading small-heading"><div><p className="eyebrow">PICK UP WHERE YOU LEFT OFF</p><h2 id="recent-heading">Recently used</h2></div><a className="text-button" href="#tools">Browse all tools <ArrowRight size={14} /></a></div><div className="mini-grid">{recentTools.slice(0, 5).map((tool) => <ToolCard key={tool.id} tool={tool} favorite={favorites.values.includes(tool.id)} onFavorite={() => favorites.toggle(tool.id)} onOpen={() => openTool(tool)} compact />)}</div></section>}

        {favoriteTools.length > 0 && !query && <section id="favorites" className="quick-section" aria-labelledby="favorites-heading"><div className="section-heading small-heading"><div><p className="eyebrow">SAVED FOR LATER</p><h2 id="favorites-heading">Your favorites</h2></div><button className="text-button" onClick={() => { setShowFavorites(true); setCategory("All tools"); document.getElementById("tools")?.scrollIntoView({ behavior: "smooth" }); }}>View all <ArrowRight size={15} /></button></div><div className="mini-grid">{favoriteTools.slice(0, 3).map((tool) => <ToolCard key={tool.id} tool={tool} favorite onFavorite={() => favorites.toggle(tool.id)} onOpen={() => openTool(tool)} compact />)}</div></section>}

        <section id="tools" className="tools-section">
          <div className="section-heading"><div><p className="eyebrow">{showFavorites ? "YOUR PERSONAL TOOLKIT" : "MADE FOR YOUR EVERYDAY"}</p><h2>{showFavorites ? "Your favorites" : "Find your perfect tool"}</h2><p className="section-subtitle">{showFavorites ? "The tools you’ve saved for quick access." : "Less busywork, more getting things done."}</p></div><div className="results-count">{filtered.length} {filtered.length === 1 ? "tool" : "tools"}</div></div>
          <div className="filter-row" aria-label="Filter by category"><div className="category-pills"><button className={category === "All tools" ? "active" : ""} onClick={() => { setCategory("All tools"); setShowFavorites(false); }}>All tools <span>{tools.length}</span></button>{categories.map((item) => <button key={item} className={category === item ? "active" : ""} onClick={() => { setCategory(item); setShowFavorites(false); }}>{item} <span>{categoryCounts[item]}</span></button>)}</div><button className={`filter-favorites ${showFavorites ? "active" : ""}`} onClick={() => { setShowFavorites((value) => !value); setCategory("All tools"); }}><Heart size={15} fill={showFavorites ? "currentColor" : "none"} /> Favorites</button></div>
          {filtered.length ? <motion.div layout className="tool-grid">{filtered.map((tool, index) => <motion.div key={tool.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * 0.025, 0.25) }}><ToolCard tool={tool} favorite={favorites.values.includes(tool.id)} onFavorite={() => favorites.toggle(tool.id)} onOpen={() => openTool(tool)} /></motion.div>)}</motion.div> : <div className="empty-state"><span className="empty-icon"><Search size={21} /></span><h3>No tools found</h3><p>Try a different search or category.</p><button className="secondary-button" onClick={() => { setQuery(""); setCategory("All tools"); setShowFavorites(false); }}>Clear filters</button></div>}
        </section>

        <section className="privacy-banner"><div className="privacy-icon"><ShieldCheck size={21} /></div><div><h3>Your privacy comes first</h3><p>Images and PDFs are processed on your device. Your files stay yours — always.</p></div><span className="privacy-tag"><span /> 100% local processing</span></section>
      </div>
    </main>

    <footer id="about" className="site-footer"><div className="footer-inner"><a className="brand" href="#" aria-label="my micro tools online home"><NextImage className="brand-mark" src="/mto_brand_logo.png" alt="" width={26} height={26} /><span>my micro tools online</span></a><p>Small Tools. Big Convenience.</p><div className="footer-copy">© my micro tools online <span>·</span> Made for the little things</div></div></footer>
  </div>;
}
