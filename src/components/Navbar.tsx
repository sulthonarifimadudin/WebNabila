"use client";

import { Moon, Palette, Sun, Sparkles } from "lucide-react";
import { Currency, Lang } from "@/data/commission";

export type ThemeMode = "maroon" | "light" | "dark";

interface NavbarProps {
  lang: Lang;
  setLang: (l: Lang) => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  theme: ThemeMode;
  setTheme: (t: ThemeMode) => void;
}

export function Navbar({
  lang,
  setLang,
  currency,
  setCurrency,
  theme,
  setTheme,
}: NavbarProps) {
  const navItems = [
    { href: "#portfolio", label: lang === "id" ? "Portofolio" : "Portfolio" },
    { href: "#pricelist", label: "Pricelist" },
    { href: "#tos", label: "ToS" },
    { href: "#queue", label: lang === "id" ? "Antrian" : "Queue" },
    { href: "#order", label: lang === "id" ? "Pesan" : "Order" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <a href="#" className="flex items-center gap-2 font-display text-xl font-bold tracking-tight">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#800000] text-white">
            <Sparkles className="h-4 w-4" />
          </span>
          <span>
            INAAN<span className="text-[var(--accent-text)]">.</span>
          </span>
        </a>

        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[var(--text-muted)] transition-colors hover:text-[#800000]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* Language Toggle */}
          <div className="flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setLang("id")}
              className={`rounded-md px-2 py-1 transition ${
                lang === "id" ? "bg-[#800000] text-white" : "text-[var(--text-muted)] hover:text-[var(--text)]"
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`rounded-md px-2 py-1 transition ${
                lang === "en" ? "bg-[#800000] text-white" : "text-[var(--text-muted)] hover:text-[var(--text)]"
              }`}
            >
              EN
            </button>
          </div>

          {/* Currency Toggle */}
          <div className="flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setCurrency("IDR")}
              className={`rounded-md px-2 py-1 transition ${
                currency === "IDR" ? "bg-[#111111] text-white dark:bg-white dark:text-black" : "text-[var(--text-muted)]"
              }`}
            >
              IDR
            </button>
            <button
              type="button"
              onClick={() => setCurrency("USD")}
              className={`rounded-md px-2 py-1 transition ${
                currency === "USD" ? "bg-[#111111] text-white dark:bg-white dark:text-black" : "text-[var(--text-muted)]"
              }`}
            >
              USD
            </button>
          </div>

          {/* Theme Switcher: Maroon / White / Dark */}
          <div className="flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setTheme("maroon")}
              title="Maroon Dominant"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 transition ${
                theme === "maroon"
                  ? "bg-[#800000] text-white"
                  : "text-[var(--text-muted)] hover:text-[var(--text)]"
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Maroon</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme("light")}
              title="White Dominant"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 transition ${
                theme === "light"
                  ? "bg-[#111111] text-white"
                  : "text-[var(--text-muted)] hover:text-[var(--text)]"
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              title="Black Dominant"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 transition ${
                theme === "dark"
                  ? "bg-white text-black"
                  : "text-[var(--text-muted)] hover:text-[var(--text)]"
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

