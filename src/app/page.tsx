"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowDownRight, ExternalLink, Lock, Sparkles } from "lucide-react";
import { Navbar, ThemeMode } from "@/components/Navbar";
import { PortfolioSection } from "@/components/PortfolioSection";
import { PricelistSection } from "@/components/PricelistSection";
import { TosAndDoDontSection } from "@/components/TosAndDoDontSection";
import {
  OrderAndQueueSection,
  PublicQueueItem,
  PublicSettings,
} from "@/components/OrderAndQueueSection";
import { AddonKey, BgKey, CropKey, Currency, Lang, StyleKey } from "@/data/commission";

export default function HomePage() {
  const [lang, setLang] = useState<Lang>("id");
  const [currency, setCurrency] = useState<Currency>("IDR");
  const [theme, setTheme] = useState<ThemeMode>("maroon");

  // Shared calculator / order state
  const [style, setStyle] = useState<StyleKey>("render");
  const [crop, setCrop] = useState<CropKey>("bust");
  const [background, setBackground] = useState<BgKey>("plain");
  const [addons, setAddons] = useState<AddonKey[]>([]);

  const [queue, setQueue] = useState<PublicQueueItem[]>([]);
  const [settings, setSettings] = useState<PublicSettings>({
    status: "OPEN",
    slotsAvailable: 4,
    maxSlots: 5,
    announcement: "Batch Open — Estimasi pengerjaan 3 hari – 5 minggu.",
  });

  const fetchQueue = useCallback(async () => {
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.queue) setQueue(data.queue);
      if (data.settings) setSettings(data.settings);
    } catch {
      // ignore initial fetch error
    }
  }, []);

  useEffect(() => {
    fetchQueue();
  }, [fetchQueue]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  const toggleAddon = (a: AddonKey) => {
    setAddons((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  };

  const scrollToOrder = () => {
    document.getElementById("order")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen">
      <Navbar
        lang={lang}
        setLang={setLang}
        currency={currency}
        setCurrency={setCurrency}
        theme={theme}
        setTheme={setTheme}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-studio-grid">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-12 md:py-20">
          <div className="md:col-span-7">
            {/* Live Commission Status Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-[#800000]/30 bg-[var(--surface)] px-3.5 py-1.5 text-xs font-bold shadow-sm">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  settings.status === "OPEN"
                    ? "animate-pulse bg-emerald-500"
                    : settings.status === "WAITLIST"
                    ? "bg-amber-500"
                    : "bg-[#800000]"
                }`}
              />
              <span>
                Commissions: <span className="text-[var(--accent-text)]">{settings.status}</span>
              </span>
              <span className="text-[var(--text-muted)]">•</span>
              <span className="text-[var(--text-muted)]">
                {settings.slotsAvailable}/{settings.maxSlots} Slots
              </span>
            </div>

            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              {lang === "id" ? (
                <>
                  Ilustrasi Karakter <span className="text-[var(--accent-text)]">Ekspresif</span> &{" "}
                  <span className="underline decoration-[var(--accent-text)] decoration-4 underline-offset-4">
                    Berbeda.
                  </span>
                </>
              ) : (
                <>
                  Expressive Character <span className="text-[var(--accent-text)]">Art</span> &{" "}
                  <span className="underline decoration-[var(--accent-text)] decoration-4 underline-offset-4">
                    Commissions.
                  </span>
                </>
              )}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-muted)]">
              {lang === "id"
                ? "Selamat datang di studio komisi Inaan. Jelajahi 25+ portofolio, hitung estimasi harga instan, pantau antrian langsung, dan pesan komisi dalam satu tempat."
                : "Welcome to Inaan's commission studio. Browse 25+ curated artworks, estimate your price instantly, track the live queue, and book your slot in one place."}
            </p>

            <p className="mt-2 text-xs font-medium text-[var(--accent-text)]">{settings.announcement}</p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#order"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--hero-cta-bg)] px-5 py-3 text-sm font-bold text-[var(--hero-cta-text)] shadow-md transition hover:-translate-y-0.5"
              >
                <Sparkles className="h-4 w-4" />
                {lang === "id" ? "Pesan Komisi" : "Book Commission"}
              </a>
              <a
                href="#portfolio"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-3 text-sm font-bold transition hover:border-[var(--accent-text)]"
              >
                {lang === "id" ? "Lihat Portofolio" : "Explore Portfolio"}
                <ArrowDownRight className="h-4 w-4 text-[var(--accent-text)]" />
              </a>
            </div>

            {/* Social Links */}
            <div className="mt-8 flex flex-wrap items-center gap-4 text-xs font-semibold text-[var(--text-muted)]">
              <span>Find Inaan on:</span>
              <a
                href="https://www.instagram.com/ini_inaan"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 transition hover:border-[#800000] hover:text-[#800000]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Instagram
              </a>
              <a
                href="https://www.tiktok.com/@_inaan"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 transition hover:border-[#800000] hover:text-[#800000]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                TikTok
              </a>
              <a
                href="https://youtube.com/@ini_inaan01"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 transition hover:border-[#800000] hover:text-[#800000]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                YouTube
              </a>
            </div>
          </div>

          {/* Right Hero Bento Card */}
          <div className="md:col-span-5">
            <div className="relative mx-auto max-w-sm">
              <div className="absolute -inset-2 rounded-3xl bg-[#800000]/20 blur-xl" />
              <div className="relative overflow-hidden rounded-3xl border-2 border-[#111111] bg-[#111111] p-2.5 shadow-2xl dark:border-[#800000]">
                <img
                  src="/icon.webp"
                  alt="Inaan Featured Artwork"
                  className="aspect-square w-full rounded-2xl object-cover"
                />
                <div className="mt-2.5 flex items-center justify-between rounded-xl bg-white/10 px-3.5 py-2.5 text-white">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-red-300">
                      Featured Artist
                    </p>
                    <p className="font-display text-sm font-bold">INAAN STUDIO</p>
                  </div>
                  <span className="rounded-lg bg-[#800000] px-2.5 py-1 text-[11px] font-bold">
                    25+ Works
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PortfolioSection
        lang={lang}
        onSelectCategoryForOrder={(selectedCrop, isFurry) => {
          setCrop(selectedCrop);
          if (isFurry && !addons.includes("furry")) {
            setAddons((prev) => [...prev, "furry"]);
          }
          scrollToOrder();
        }}
      />

      <PricelistSection
        lang={lang}
        currency={currency}
        style={style}
        setStyle={setStyle}
        crop={crop}
        setCrop={setCrop}
        background={background}
        setBackground={setBackground}
        addons={addons}
        toggleAddon={toggleAddon}
        onProceedToOrder={scrollToOrder}
      />

      <TosAndDoDontSection lang={lang} setLang={setLang} />

      <OrderAndQueueSection
        lang={lang}
        currency={currency}
        setCurrency={setCurrency}
        style={style}
        setStyle={setStyle}
        crop={crop}
        setCrop={setCrop}
        background={background}
        setBackground={setBackground}
        addons={addons}
        toggleAddon={toggleAddon}
        queue={queue}
        settings={settings}
        onOrderCreated={fetchQueue}
      />

      {/* Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--surface)] py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-[var(--text-muted)] sm:px-6">
          <p>
            © {new Date().getFullYear()} <strong className="text-[var(--text)]">INAAN</strong> —
            Illustration Commission Portal.
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 font-semibold transition hover:border-[#800000] hover:text-[#800000]"
          >
            <Lock className="h-3 w-3" />
            Artist Admin
          </Link>
        </div>
      </footer>
    </div>
  );
}

