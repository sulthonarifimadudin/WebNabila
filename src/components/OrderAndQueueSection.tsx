"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  ListOrdered,
  Minus,
  Plus,
  Search,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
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

export interface PublicQueueItem {
  id: string;
  code: string;
  clientInitial: string;
  style: string;
  crop: string;
  background: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicSettings {
  status: "OPEN" | "WAITLIST" | "CLOSED";
  slotsAvailable: number;
  maxSlots: number;
  announcement: string;
}

interface OrderItemDraft {
  style: StyleKey;
  crop: CropKey;
  background: BgKey;
  addons: AddonKey[];
  referenceLink: string;
  notes: string;
}

interface OrderAndQueueSectionProps {
  lang: Lang;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  style: StyleKey;
  setStyle: (s: StyleKey) => void;
  crop: CropKey;
  setCrop: (c: CropKey) => void;
  background: BgKey;
  setBackground: (b: BgKey) => void;
  addons: AddonKey[];
  toggleAddon: (a: AddonKey) => void;
  queue: PublicQueueItem[];
  settings: PublicSettings;
  onOrderCreated: () => void;
}

const STATUS_BADGES: Record<string, { label: string; cls: string }> = {
  WAITING_DP: {
    label: "Waiting DP",
    cls: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  },
  IN_QUEUE: {
    label: "In Queue",
    cls: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300 border-zinc-500/30",
  },
  SKETCHING: {
    label: "Sketching",
    cls: "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30",
  },
  RENDERING: {
    label: "Rendering",
    cls: "bg-[#800000]/15 text-[#800000] dark:text-red-400 border-[#800000]/40",
  },
  DONE: {
    label: "Done",
    cls: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  },
};

export function OrderAndQueueSection({
  lang,
  currency,
  setCurrency,
  style,
  crop,
  background,
  addons,
  queue,
  settings,
  onOrderCreated,
}: OrderAndQueueSectionProps) {
  const [clientName, setClientName] = useState("");
  const [contactPlatform, setContactPlatform] = useState<
    "WhatsApp" | "Instagram" | "Discord" | "Email"
  >("Instagram");
  const [contactHandle, setContactHandle] = useState("");
  const [items, setItems] = useState<OrderItemDraft[]>([
    {
      style,
      crop,
      background,
      addons,
      referenceLink: "",
      notes: "",
    },
  ]);
  const [agreedTos, setAgreedTos] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submittedOrder, setSubmittedOrder] = useState<{
    code: string;
    total: number;
    dp: number;
    currency: Currency;
    summaryText: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Sync item #1 when user tweaks estimator or picks from portfolio lightbox
  useEffect(() => {
    setItems((prev) => {
      if (prev.length === 0) return prev;
      const first = prev[0];
      if (
        first.style === style &&
        first.crop === crop &&
        first.background === background &&
        first.addons.join(",") === addons.join(",")
      ) {
        return prev;
      }
      return [{ ...first, style, crop, background, addons }, ...prev.slice(1)];
    });
  }, [style, crop, background, addons]);

  const setQuantity = (nextQty: number) => {
    const clamped = Math.max(1, Math.min(10, nextQty));
    setItems((prev) => {
      if (clamped === prev.length) return prev;
      if (clamped < prev.length) return prev.slice(0, clamped);
      const last = prev[prev.length - 1] ?? {
        style,
        crop,
        background,
        addons: [],
        referenceLink: "",
        notes: "",
      };
      const added: OrderItemDraft[] = Array.from(
        { length: clamped - prev.length },
        () => ({
          style: last.style,
          crop: last.crop,
          background: last.background,
          addons: [...last.addons],
          referenceLink: "",
          notes: "",
        })
      );
      return [...prev, ...added];
    });
  };

  const updateItem = (idx: number, patch: Partial<OrderItemDraft>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const toggleItemAddon = (idx: number, key: AddonKey) => {
    setItems((prev) =>
      prev.map((it, i) => {
        if (i !== idx) return it;
        const exists = it.addons.includes(key);
        return {
          ...it,
          addons: exists ? it.addons.filter((k) => k !== key) : [...it.addons, key],
        };
      })
    );
  };

  const itemEstimates = items.map((it) =>
    calculateEstimate({
      style: it.style,
      crop: it.crop,
      background: it.background,
      addons: it.addons,
      currency,
    })
  );

  const grandTotal = itemEstimates.reduce((sum, e) => sum + e.total, 0);
  const grandDp = Math.round(grandTotal * 0.5);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!agreedTos) {
      setErrorMsg(
        lang === "id"
          ? "Harap centang persetujuan Terms of Service terlebih dahulu."
          : "Please agree to the Terms of Service first."
      );
      return;
    }

    setSubmitting(true);
    try {
      const detailedLines = items.map((it, idx) => {
        const sLabel = STYLES.find((s) => s.key === it.style)?.label ?? it.style;
        const cLabel = CROPS.find((c) => c.key === it.crop)?.label ?? it.crop;
        const bLabel = BACKGROUNDS.find((b) => b.key === it.background)?.label ?? it.background;
        const aLabels = it.addons
          .map((k) => ADDONS.find((a) => a.key === k)?.label)
          .filter(Boolean) as string[];
        const sub = itemEstimates[idx].total;
        return {
          idx: idx + 1,
          sLabel,
          cLabel,
          bLabel,
          aLabels,
          sub,
          ref: it.referenceLink.trim(),
          notes: it.notes.trim(),
        };
      });

      const styleField =
        items.length === 1
          ? detailedLines[0].sLabel
          : `${items.length} Gambar (${detailedLines.map((d) => d.sLabel).join(", ")})`;
      const cropField =
        items.length === 1
          ? detailedLines[0].cLabel
          : detailedLines.map((d) => `#${d.idx} ${d.cLabel}`).join(", ");
      const bgField =
        items.length === 1
          ? detailedLines[0].bLabel
          : detailedLines.map((d) => `#${d.idx} ${d.bLabel}`).join(", ");
      const allAddons = Array.from(new Set(detailedLines.flatMap((d) => d.aLabels)));
      const combinedRef = detailedLines
        .map((d) => (d.ref ? (items.length > 1 ? `#${d.idx}: ${d.ref}` : d.ref) : ""))
        .filter(Boolean)
        .join(" | ");
      const combinedNotes = detailedLines
        .map((d) => {
          const head = `[Gambar #${d.idx}: ${d.sLabel} • ${d.cLabel} • ${d.bLabel}${
            d.aLabels.length ? ` • ${d.aLabels.join(", ")}` : ""
          } (${formatMoney(d.sub, currency)})]`;
          const extra = [
            d.ref ? `Ref: ${d.ref}` : "",
            d.notes ? `Catatan: ${d.notes}` : "",
          ]
            .filter(Boolean)
            .join(" | ");
          return extra ? `${head} ${extra}` : head;
        })
        .join("\n");

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName,
          contactPlatform,
          contactHandle,
          style: styleField,
          crop: cropField,
          background: bgField,
          addons: allAddons,
          currency,
          estimatedTotal: grandTotal,
          dpAmount: grandDp,
          referenceLink: combinedRef,
          notes: combinedNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to submit order.");
        return;
      }

      const summaryText = [
        `Halo Inaan! Saya baru kirim order via web:`,
        `Kode Antrian: #${data.order.code}`,
        `Nama: ${clientName} (${contactPlatform}: ${contactHandle})`,
        `Jumlah Pesanan: ${items.length} Gambar`,
        ``,
        ...detailedLines.map(
          (d) =>
            `• Gambar #${d.idx}: ${d.sLabel} | ${d.cLabel} | ${d.bLabel}${
              d.aLabels.length ? ` | Add-ons: ${d.aLabels.join(", ")}` : ""
            } (${formatMoney(d.sub, currency)})${d.ref ? `\n  Ref: ${d.ref}` : ""}${
              d.notes ? `\n  Catatan: ${d.notes}` : ""
            }`
        ),
        ``,
        `Estimasi Total: ${formatMoney(grandTotal, currency)}`,
        `DP 50%: ${formatMoney(grandDp, currency)}`,
      ].join("\n");

      setSubmittedOrder({
        code: data.order.code,
        total: grandTotal,
        dp: grandDp,
        currency,
        summaryText,
      });

      setClientName("");
      setContactHandle("");
      setItems([
        {
          style,
          crop,
          background,
          addons,
          referenceLink: "",
          notes: "",
        },
      ]);
      setAgreedTos(false);
      onOrderCreated();
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredQueue = queue.filter((q) => {
    if (!searchQuery.trim()) return true;
    const term = searchQuery.toLowerCase();
    return (
      q.code.toLowerCase().includes(term) ||
      q.clientInitial.toLowerCase().includes(term) ||
      q.style.toLowerCase().includes(term)
    );
  });

  return (
    <section
      id="order"
      className="border-t border-[var(--border)] bg-[var(--surface-muted)]/60 py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left: Order Form */}
          <div className="lg:col-span-7">
            <span className="inline-block rounded-full bg-[var(--maroon-soft)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--accent-text)]">
              Commission Booking
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight">
              {lang === "id" ? "Form Pemesanan" : "Order Commission"}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              {lang === "id"
                ? "Bisa pesan lebih dari 1 gambar sekaligus. Setiap gambar bisa diatur detailnya masing-masing."
                : "Order 1 or multiple artworks at once—each artwork has its own customizable details."}
            </p>

            {settings.status === "CLOSED" ? (
              <div className="mt-6 rounded-2xl border border-[#800000] bg-[#111111] p-6 text-white">
                <h3 className="font-display text-lg font-bold">Commissions Currently Closed</h3>
                <p className="mt-1 text-sm text-white/75">{settings.announcement}</p>
              </div>
            ) : submittedOrder ? (
              <div className="mt-6 rounded-2xl border-2 border-[#800000] bg-[var(--surface)] p-6 shadow-lg">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#800000] text-white">
                    <CheckCircle2 className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#800000]">
                      Order Recorded
                    </p>
                    <h3 className="font-display text-2xl font-bold">
                      Code: #{submittedOrder.code}
                    </h3>
                  </div>
                </div>
                <p className="mt-3 text-sm text-[var(--text-muted)]">
                  {lang === "id"
                    ? "Pesananmu sudah masuk daftar antrian (status: Waiting DP). Silakan salin format di bawah lalu kirim ke Instagram / WhatsApp Inaan untuk konfirmasi DP 50%."
                    : "Your order is now in the queue (status: Waiting DP). Copy the summary below and send it to Inaan's Instagram / WhatsApp to confirm your 50% DP."}
                </p>

                <pre className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4 text-xs leading-relaxed">
                  {submittedOrder.summaryText}
                </pre>

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(submittedOrder.summaryText);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#800000] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#640000]"
                  >
                    <Copy className="h-4 w-4" />
                    {copied
                      ? lang === "id"
                        ? "Tersalin!"
                        : "Copied!"
                      : lang === "id"
                      ? "Salin Format Order"
                      : "Copy Order Summary"}
                  </button>

                  <a
                    href="https://www.instagram.com/ini_inaan"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-xs font-bold transition hover:border-[#800000]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Instagram DM (@ini_inaan)
                  </a>

                  <button
                    type="button"
                    onClick={() => setSubmittedOrder(null)}
                    className="ml-auto text-xs font-semibold text-[var(--text-muted)] underline hover:text-[var(--text)]"
                  >
                    {lang === "id" ? "Buat Pesanan Lain" : "New Order"}
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="mt-6 space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
              >
                {/* Client Info */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {lang === "id" ? "Nama / Nickname *" : "Name / Nickname *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="e.g. Raka / Alex"
                      className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#800000]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {lang === "id" ? "Kontak Utama *" : "Contact Handle *"}
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      <select
                        value={contactPlatform}
                        onChange={(e) =>
                          setContactPlatform(
                            e.target.value as "WhatsApp" | "Instagram" | "Discord" | "Email"
                          )
                        }
                        className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-2.5 text-xs font-semibold outline-none focus:border-[#800000]"
                      >
                        <option value="Instagram">IG</option>
                        <option value="WhatsApp">WA</option>
                        <option value="Discord">Discord</option>
                        <option value="Email">Email</option>
                      </select>
                      <input
                        type="text"
                        required
                        value={contactHandle}
                        onChange={(e) => setContactHandle(e.target.value)}
                        placeholder="@username / 08xxx"
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#800000]"
                      />
                    </div>
                  </div>
                </div>

                {/* Quantity & Currency Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-3.5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {lang === "id" ? "Jumlah Gambar Dipesan" : "Number of Artworks"}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {lang === "id"
                        ? "Setiap tambahan gambar akan muncul form detailnya"
                        : "Each artwork gets its own detail configuration"}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1">
                      <button
                        type="button"
                        onClick={() => setQuantity(items.length - 1)}
                        disabled={items.length <= 1}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg transition hover:bg-[var(--surface-muted)] disabled:opacity-40"
                        aria-label="Kurangi jumlah"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-8 text-center font-display text-sm font-bold">
                        {items.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity(items.length + 1)}
                        disabled={items.length >= 10}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#800000] text-white transition hover:bg-[#640000] disabled:opacity-40"
                        aria-label="Tambah jumlah"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => setCurrency("IDR")}
                        className={`rounded-md px-2 py-1 ${
                          currency === "IDR" ? "bg-[#800000] text-white" : "text-[var(--text-muted)]"
                        }`}
                      >
                        IDR
                      </button>
                      <button
                        type="button"
                        onClick={() => setCurrency("USD")}
                        className={`rounded-md px-2 py-1 ${
                          currency === "USD" ? "bg-[#800000] text-white" : "text-[var(--text-muted)]"
                        }`}
                      >
                        USD
                      </button>
                    </div>
                  </div>
                </div>

                {/* Per-Artwork Detail Cards */}
                <div className="space-y-4">
                  {items.map((item, idx) => {
                    const est = itemEstimates[idx];
                    return (
                      <div
                        key={idx}
                        className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/50 p-4"
                      >
                        <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#800000] text-xs font-bold text-white">
                              {idx + 1}
                            </span>
                            <span className="font-display text-sm font-bold">
                              {lang === "id" ? `Detail Gambar #${idx + 1}` : `Artwork #${idx + 1}`}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-lg bg-[#111111] px-2.5 py-1 text-xs font-bold text-white">
                              {formatMoney(est.total, currency)}
                            </span>
                            {items.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setItems((prev) => prev.filter((_, i) => i !== idx))
                                }
                                title="Hapus gambar ini"
                                className="rounded-lg p-1 text-red-500 transition hover:bg-red-500/10"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Spec Selection */}
                        <div className="grid gap-3 sm:grid-cols-3">
                          <div>
                            <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                              Style
                            </label>
                            <select
                              value={item.style}
                              onChange={(e) =>
                                updateItem(idx, { style: e.target.value as StyleKey })
                              }
                              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold outline-none focus:border-[#800000]"
                            >
                              {STYLES.map((s) => (
                                <option key={s.key} value={s.key}>
                                  {s.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                              Crop
                            </label>
                            <select
                              value={item.crop}
                              onChange={(e) =>
                                updateItem(idx, { crop: e.target.value as CropKey })
                              }
                              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold outline-none focus:border-[#800000]"
                            >
                              {CROPS.map((c) => (
                                <option key={c.key} value={c.key}>
                                  {c.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                              Background
                            </label>
                            <select
                              value={item.background}
                              onChange={(e) =>
                                updateItem(idx, { background: e.target.value as BgKey })
                              }
                              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold outline-none focus:border-[#800000]"
                            >
                              {BACKGROUNDS.map((b) => (
                                <option key={b.key} value={b.key}>
                                  {b.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Add-ons */}
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            Add-ons
                          </label>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {ADDONS.map((a) => {
                              const active = item.addons.includes(a.key);
                              return (
                                <button
                                  key={a.key}
                                  type="button"
                                  onClick={() => toggleItemAddon(idx, a.key)}
                                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                                    active
                                      ? "border-[#800000] bg-[#800000] text-white"
                                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]"
                                  }`}
                                >
                                  {a.label} ({a.tag})
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Reference & Notes per item */}
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                              {lang === "id" ? "Link Referensi" : "Reference Link"}
                            </label>
                            <input
                              type="text"
                              value={item.referenceLink}
                              onChange={(e) =>
                                updateItem(idx, { referenceLink: e.target.value })
                              }
                              placeholder="https://drive.google.com/..."
                              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs outline-none transition focus:border-[#800000]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                              {lang === "id" ? "Pose / Catatan" : "Pose / Notes"}
                            </label>
                            <input
                              type="text"
                              value={item.notes}
                              onChange={(e) => updateItem(idx, { notes: e.target.value })}
                              placeholder={
                                lang === "id"
                                  ? "Ekspresi, outfit, mood warna..."
                                  : "Expression, outfit, mood..."
                              }
                              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs outline-none transition focus:border-[#800000]"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {items.length < 10 && (
                    <button
                      type="button"
                      onClick={() => setQuantity(items.length + 1)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border)] py-2.5 text-xs font-bold text-[var(--text-muted)] transition hover:border-[#800000] hover:text-[var(--text)]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {lang === "id" ? "Tambah Gambar Lagi" : "Add Another Artwork"}
                    </button>
                  )}
                </div>

                {/* Live Price Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#111111] px-4 py-3 text-white">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-white/60">
                      {lang === "id"
                        ? `Estimasi Total (${items.length} Gambar)`
                        : `Estimated Total (${items.length} Artwork${items.length > 1 ? "s" : ""})`}
                    </span>
                    <p className="font-display text-xl font-bold">
                      {formatMoney(grandTotal, currency)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] uppercase tracking-wider text-white/60">
                      DP 50%
                    </span>
                    <p className="text-sm font-bold text-[#ff8585]">
                      {formatMoney(grandDp, currency)}
                    </p>
                  </div>
                </div>

                <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[var(--text-muted)]">
                  <input
                    type="checkbox"
                    checked={agreedTos}
                    onChange={(e) => setAgreedTos(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#800000]"
                  />
                  <span>
                    {lang === "id"
                      ? "Saya sudah membaca dan menyetujui Terms of Service (termasuk DP 50% dan kebijakan no-refund)."
                      : "I have read and agree to the Terms of Service (including 50% DP and no-refund policy)."}
                  </span>
                </label>

                {errorMsg && (
                  <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-600">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#800000] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#640000] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {submitting
                    ? lang === "id"
                      ? "Mengirim..."
                      : "Submitting..."
                    : lang === "id"
                    ? "Kirim Pesanan & Masuk Antrian"
                    : "Submit Order & Join Queue"}
                </button>
              </form>
            )}
          </div>

          {/* Right: Live Queue Tracker */}
          <div id="queue" className="lg:col-span-5">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#111111] text-white">
                    <ListOrdered className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-bold">
                      {lang === "id" ? "Antrian Komisi" : "Live Queue"}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      {lang === "id"
                        ? "Pantau progres pesanan secara real-time"
                        : "Track commission progress in real time"}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--maroon-soft)] px-3 py-1 text-xs font-bold text-[var(--accent-text)]">
                  <Sparkles className="h-3 w-3" />
                  {settings.slotsAvailable}/{settings.maxSlots} Slots
                </span>
              </div>

              {/* Search Queue */}
              <div className="relative mt-4">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    lang === "id" ? "Cari kode antrian (mis. IN-001)..." : "Search code (e.g. IN-001)..."
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] py-2 pl-9 pr-3 text-xs outline-none focus:border-[#800000]"
                />
              </div>

              {/* Queue List */}
              <div className="mt-4 max-h-[520px] space-y-3 overflow-y-auto pr-1">
                {filteredQueue.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[var(--border)] p-6 text-center text-xs text-[var(--text-muted)]">
                    {lang === "id" ? "Belum ada antrian yang cocok." : "No matching queue entries."}
                  </div>
                ) : (
                  filteredQueue.map((item) => {
                    const badge = STATUS_BADGES[item.status] ?? {
                      label: item.status,
                      cls: "bg-zinc-500/15 text-zinc-600 border-zinc-500/30",
                    };
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-3.5 transition hover:border-[#800000]/50"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="rounded-md bg-[#111111] px-2 py-0.5 font-mono text-xs font-bold text-white">
                              #{item.code}
                            </span>
                            <span className="text-sm font-bold">{item.clientInitial}</span>
                          </div>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badge.cls}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-xs text-[var(--text-muted)]">
                          <span>
                            {item.style} • {item.crop}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px]">
                            <Clock className="h-3 w-3" />
                            {new Date(item.updatedAt).toLocaleDateString("id-ID", {
                              day: "2-digit",
                              month: "short",
                            })}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
