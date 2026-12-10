"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X, Sparkles } from "lucide-react";
import portfolioData from "@/data/portfolio.json";
import { CropKey, Lang } from "@/data/commission";

export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  slug: string;
  src: string;
  width: number;
  height: number;
}

const CATEGORIES = [
  "All",
  "Headshot",
  "Bust-up",
  "Half Body",
  "Knee-up",
  "Full Body",
  "Furry",
];

function mapSlugToCrop(slug: string): CropKey {
  if (slug === "headshot") return "headshot";
  if (slug === "bust-up") return "bust";
  if (slug === "half-body") return "half";
  if (slug === "knee-up") return "knee";
  if (slug === "full-body") return "full";
  return "half";
}

interface PortfolioSectionProps {
  lang: Lang;
  onSelectCategoryForOrder: (crop: CropKey, isFurry: boolean) => void;
}

export function PortfolioSection({ lang, onSelectCategoryForOrder }: PortfolioSectionProps) {
  const [activeCat, setActiveCat] = useState("All");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const items = portfolioData as PortfolioItem[];
  const filtered =
    activeCat === "All" ? items : items.filter((item) => item.category === activeCat);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight")
        setLightboxIdx((i) => (i === null ? null : (i + 1) % filtered.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + filtered.length) % filtered.length
        );
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, filtered.length]);

  const currentItem = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <section id="portfolio" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="inline-block rounded-full bg-[var(--maroon-soft)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--accent-text)]">
            Art Samples
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {lang === "id" ? "Portofolio Pilihan" : "Selected Works"}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {lang === "id"
              ? "Klik karya mana saja untuk melihat detail ukuran penuh."
              : "Click any artwork to inspect in full resolution."}
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const count =
              cat === "All"
                ? items.length
                : items.filter((i) => i.category === cat).length;
            const active = activeCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCat(cat);
                  setLightboxIdx(null);
                }}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-[#800000] bg-[#800000] text-white shadow-sm"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[#800000] hover:text-[var(--text)]"
                }`}
              >
                {cat} <span className="opacity-70">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Masonry Grid */}
      <div className="columns-2 gap-4 space-y-4 sm:columns-3 lg:columns-4">
        {filtered.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightboxIdx(idx)}
            className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-left transition duration-300 hover:-translate-y-1 hover:border-[#800000] hover:shadow-xl"
          >
            <img
              src={item.src}
              alt={item.title}
              loading="lazy"
              className="h-auto w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/80 via-black/15 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <div className="flex justify-end">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-black">
                  <Expand className="h-4 w-4" />
                </span>
              </div>
              <div>
                <span className="inline-block rounded-md bg-[#800000] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  {item.category}
                </span>
                <p className="mt-1 text-xs font-semibold text-white">{item.title}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {currentItem && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#121214] text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-[#800000] px-2.5 py-0.5 text-xs font-bold uppercase">
                  {currentItem.category}
                </span>
                <span className="text-sm font-semibold">{currentItem.title}</span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                className="rounded-lg p-1.5 text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-black p-4">
              <img
                src={currentItem.src}
                alt={currentItem.title}
                className="max-h-[68vh] w-auto rounded-lg object-contain"
              />
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length)
                }
                className="absolute left-3 rounded-full bg-black/70 p-2 text-white transition hover:bg-[#800000]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx + 1) % filtered.length)}
                className="absolute right-3 rounded-full bg-black/70 p-2 text-white transition hover:bg-[#800000]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-4 py-3">
              <span className="text-xs text-white/60">
                {lightboxIdx + 1} / {filtered.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  const crop = mapSlugToCrop(currentItem.slug);
                  const isFurry = currentItem.slug === "furry";
                  setLightboxIdx(null);
                  onSelectCategoryForOrder(crop, isFurry);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#800000] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#a10000]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {lang === "id" ? "Pesan Kategori Ini" : "Order This Category"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

