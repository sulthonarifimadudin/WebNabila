"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  ListOrdered,
  Search,
  Send,
  Sparkles,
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
  setStyle,
  crop,
  setCrop,
  background,
  setBackground,
  addons,
  toggleAddon,
  queue,
  settings,
  onOrderCreated,
}: OrderAndQueueSectionProps) {
  const [clientName, setClientName] = useState("");
  const [contactPlatform, setContactPlatform] = useState<
    "WhatsApp" | "Instagram" | "Discord" | "Email"
  >("Instagram");
  const [contactHandle, setContactHandle] = useState("");
  const [referenceLink, setReferenceLink] = useState("");
  const [notes, setNotes] = useState("");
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

  const estimate = calculateEstimate({ style, crop, background, addons, currency });

  const selectedStyleLabel = STYLES.find((s) => s.key === style)?.label ?? style;
  const selectedCropLabel = CROPS.find((c) => c.key === crop)?.label ?? crop;
  const selectedBgLabel = BACKGROUNDS.find((b) => b.key === background)?.label ?? background;
  const selectedAddonLabels = addons
    .map((k) => ADDONS.find((a) => a.key === k)?.label)
    .filter(Boolean) as string[];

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
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName,
          contactPlatform,
          contactHandle,
          style: selectedStyleLabel,
          crop: selectedCropLabel,
          background: selectedBgLabel,
          addons: selectedAddonLabels,
          currency,
          estimatedTotal: estimate.total,
          dpAmount: estimate.dp,
          referenceLink,
          notes,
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
        `Paket: ${selectedStyleLabel} • ${selectedCropLabel}`,
        `Background: ${selectedBgLabel}`,
        `Add-ons: ${selectedAddonLabels.join(", ") || "None"}`,
        `Estimasi Total: ${formatMoney(estimate.total, currency)}`,
        `DP 50%: ${formatMoney(estimate.dp, currency)}`,
        `Referensi: ${referenceLink || "-"}`,
        `Catatan: ${notes || "-"}`,
      ].join("\n");

      setSubmittedOrder({
        code: data.order.code,
        total: estimate.total,
        dp: estimate.dp,
        currency,
        summaryText,
      });

      setClientName("");
      setContactHandle("");
      setReferenceLink("");
      setNotes("");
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
                ? "Isi detail komisi di bawah. Pesanan akan langsung masuk ke antrian dengan kode tracking."
                : "Fill your commission details below. Your order will appear in the live queue with a tracking code."}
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

                {/* Spec Selection */}
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Style
                    </label>
                    <select
                      value={style}
                      onChange={(e) => setStyle(e.target.value as StyleKey)}
                      className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2.5 text-sm font-medium outline-none focus:border-[#800000]"
                    >
                      {STYLES.map((s) => (
                        <option key={s.key} value={s.key}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Crop
                    </label>
                    <select
                      value={crop}
                      onChange={(e) => setCrop(e.target.value as CropKey)}
                      className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2.5 text-sm font-medium outline-none focus:border-[#800000]"
                    >
                      {CROPS.map((c) => (
                        <option key={c.key} value={c.key}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Background
                    </label>
                    <select
                      value={background}
                      onChange={(e) => setBackground(e.target.value as BgKey)}
                      className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2.5 text-sm font-medium outline-none focus:border-[#800000]"
                    >
                      {BACKGROUNDS.map((b) => (
                        <option key={b.key} value={b.key}>
                          {b.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Addons + Currency */}
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Add-ons
                    </label>
                    <div className="flex gap-1 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => setCurrency("IDR")}
                        className={`rounded-md px-2 py-0.5 ${
                          currency === "IDR" ? "bg-[#800000] text-white" : "text-[var(--text-muted)]"
                        }`}
                      >
                        IDR
                      </button>
                      <button
                        type="button"
                        onClick={() => setCurrency("USD")}
                        className={`rounded-md px-2 py-0.5 ${
                          currency === "USD" ? "bg-[#800000] text-white" : "text-[var(--text-muted)]"
                        }`}
                      >
                        USD
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {ADDONS.map((a) => {
                      const active = addons.includes(a.key);
                      return (
                        <button
                          key={a.key}
                          type="button"
                          onClick={() => toggleAddon(a.key)}
                          className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                            active
                              ? "border-[#800000] bg-[#800000] text-white"
                              : "border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-muted)]"
                          }`}
                        >
                          {a.label} ({a.tag})
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {lang === "id"
                      ? "Link Referensi (Google Drive / Pinterest / Img)"
                      : "Reference Link (Google Drive / Pinterest)"}
                  </label>
                  <input
                    type="text"
                    value={referenceLink}
                    onChange={(e) => setReferenceLink(e.target.value)}
                    placeholder="https://drive.google.com/..."
                    className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#800000]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {lang === "id" ? "Deskripsi & Detail Pose / Ekspresi" : "Brief & Pose / Expression"}
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      lang === "id"
                        ? "Jelaskan karakter, pose, mood warna, atau detail pakaian..."
                        : "Describe your character, pose, mood, or outfit details..."
                    }
                    className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#800000]"
                  />
                </div>

                {/* Live Price Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#111111] px-4 py-3 text-white">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-white/60">
                      {lang === "id" ? "Estimasi Total" : "Estimated Total"}
                    </span>
                    <p className="font-display text-xl font-bold">
                      {formatMoney(estimate.total, currency)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] uppercase tracking-wider text-white/60">
                      DP 50%
                    </span>
                    <p className="text-sm font-bold text-[#ff8585]">
                      {formatMoney(estimate.dp, currency)}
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

