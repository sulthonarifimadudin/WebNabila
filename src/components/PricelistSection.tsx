"use client";

import { ArrowRight, Calculator, Check } from "lucide-react";
import {
  ADDONS,
  AddonKey,
  BACKGROUNDS,
  BgKey,
  calculateEstimate,
  CROPS,
  CropKey,
  Currency,
  formatMoney,
  Lang,
  STYLES,
  StyleKey,
} from "@/data/commission";

interface PricelistSectionProps {
  lang: Lang;
  currency: Currency;
  style: StyleKey;
  setStyle: (s: StyleKey) => void;
  crop: CropKey;
  setCrop: (c: CropKey) => void;
  background: BgKey;
  setBackground: (b: BgKey) => void;
  addons: AddonKey[];
  toggleAddon: (a: AddonKey) => void;
  onProceedToOrder: () => void;
}

export function PricelistSection({
  lang,
  currency,
  style,
  setStyle,
  crop,
  setCrop,
  background,
  setBackground,
  addons,
  toggleAddon,
  onProceedToOrder,
}: PricelistSectionProps) {
  const estimate = calculateEstimate({
    style,
    crop,
    background,
    addons,
    currency,
  });

  return (
    <section
      id="pricelist"
      className="border-y border-[var(--border)] bg-[var(--surface-muted)]/60 py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-block rounded-full bg-[var(--maroon-soft)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--accent-text)]">
              Commission Rates
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {lang === "id" ? "Pricelist & Kalkulator Harga" : "Pricelist & Price Estimator"}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              {lang === "id"
                ? "Harga personal use. Klik opsi di kalkulator untuk langsung menghitung estimasi & DP 50%."
                : "Personal use rates. Select options in the estimator to preview total & 50% DP."}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-muted)]">
            {lang === "id" ? "Mata uang aktif:" : "Active currency:"}{" "}
            <span className="font-bold text-[var(--accent-text)]">{currency}</span>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Full Matrix Table + BG + Add-ons */}
          <div className="space-y-6 lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
              <div className="border-b border-[var(--border)] bg-[#111111] px-5 py-3.5 text-white">
                <h3 className="font-display text-sm font-bold uppercase tracking-wider">
                  Base Pricelist (Personal Use)
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)] text-xs uppercase tracking-wider text-[var(--text-muted)]">
                      <th className="px-5 py-3 font-semibold">Crop</th>
                      {STYLES.map((s) => (
                        <th key={s.key} className="px-4 py-3 font-semibold">
                          {s.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {CROPS.map((c) => (
                      <tr key={c.key} className="transition hover:bg-[var(--maroon-soft)]/50">
                        <td className="px-5 py-3.5 font-semibold">{c.label}</td>
                        {STYLES.map((s) => {
                          const isSelected = crop === c.key && style === s.key;
                          const val =
                            currency === "IDR"
                              ? formatMoney(c.prices[s.key].idr, "IDR")
                              : formatMoney(c.prices[s.key].usd, "USD");
                          return (
                            <td key={s.key} className="px-4 py-3.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setCrop(c.key);
                                  setStyle(s.key);
                                }}
                                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                                  isSelected
                                    ? "bg-[#800000] text-white shadow-sm"
                                    : "hover:bg-[var(--surface-muted)]"
                                }`}
                              >
                                {val}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Background & Additional Fees */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
                <h4 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--accent-text)]">
                  Background
                </h4>
                <ul className="mt-3 space-y-2.5 text-sm">
                  {BACKGROUNDS.map((bg) => (
                    <li key={bg.key} className="flex items-center justify-between gap-2">
                      <span className="text-[var(--text-muted)]">{bg.label}</span>
                      <span className="font-semibold">{bg.note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
                <h4 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--accent-text)]">
                  Additional Fee
                </h4>
                <ul className="mt-3 space-y-2.5 text-sm">
                  {ADDONS.map((a) => (
                    <li key={a.key} className="flex items-center justify-between gap-2">
                      <span className="text-[var(--text-muted)]">{a.label}</span>
                      <span className="rounded-md bg-[var(--surface-muted)] px-2 py-0.5 text-xs font-bold">
                        {a.tag}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right: Interactive Estimator Card */}
          <div className="lg:col-span-5">
            <div className="sticky top-20 rounded-2xl border-2 border-[#800000] bg-[var(--surface)] p-6 shadow-lg">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#800000] text-white">
                  <Calculator className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold">
                    {lang === "id" ? "Kalkulator Estimasi" : "Price Estimator"}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {lang === "id" ? "Simulasi sebelum isi form order" : "Preview before ordering"}
                  </p>
                </div>
              </div>

              {/* Style */}
              <div className="mt-5">
                <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  1. Style
                </label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {STYLES.map((s) => (
                    <button
                      key={s.key}
                      type="button"
                      onClick={() => setStyle(s.key)}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        style === s.key
                          ? "border-[#800000] bg-[#800000] text-white"
                          : "border-[var(--border)] bg-[var(--surface-muted)] hover:border-[#800000]"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Crop */}
              <div className="mt-4">
                <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  2. Crop
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {CROPS.map((c) => (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => setCrop(c.key)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                        crop === c.key
                          ? "border-[#111111] bg-[#111111] text-white dark:border-white dark:bg-white dark:text-black"
                          : "border-[var(--border)] bg-[var(--surface-muted)] hover:border-[#800000]"
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Background */}
              <div className="mt-4">
                <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  3. Background
                </label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {BACKGROUNDS.map((b) => (
                    <button
                      key={b.key}
                      type="button"
                      onClick={() => setBackground(b.key)}
                      className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                        background === b.key
                          ? "border-[#800000] bg-[#800000] text-white"
                          : "border-[var(--border)] bg-[var(--surface-muted)] hover:border-[#800000]"
                      }`}
                    >
                      {b.key === "plain" ? "Plain" : b.key === "medium" ? "Medium" : "Detail"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Add-ons */}
              <div className="mt-4">
                <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  4. Add-ons
                </label>
                <div className="mt-2 space-y-2">
                  {ADDONS.map((a) => {
                    const checked = addons.includes(a.key);
                    return (
                      <button
                        key={a.key}
                        type="button"
                        onClick={() => toggleAddon(a.key)}
                        className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium transition ${
                          checked
                            ? "border-[#800000] bg-[var(--maroon-soft)] text-[var(--text)]"
                            : "border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-muted)]"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={`inline-flex h-4 w-4 items-center justify-center rounded border ${
                              checked
                                ? "border-[#800000] bg-[#800000] text-white"
                                : "border-[var(--border)]"
                            }`}
                          >
                            {checked && <Check className="h-3 w-3" />}
                          </span>
                          {a.label}
                        </span>
                        <span className="font-bold">{a.tag}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Summary Box */}
              <div className="mt-6 rounded-xl bg-[#111111] p-4 text-white">
                <div className="flex items-center justify-between text-xs text-white/70">
                  <span>{lang === "id" ? "Estimasi Total" : "Estimated Total"}</span>
                  <span>{lang === "id" ? "DP 50% (Masuk Antrian)" : "50% Down Payment"}</span>
                </div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="font-display text-2xl font-bold">
                    {formatMoney(estimate.total, currency)}
                  </span>
                  <span className="rounded-md bg-[#800000] px-2.5 py-1 text-xs font-bold">
                    DP {formatMoney(estimate.dp, currency)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onProceedToOrder}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#800000] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#640000]"
              >
                {lang === "id" ? "Lanjut Pesan dengan Setup Ini" : "Order with This Setup"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

