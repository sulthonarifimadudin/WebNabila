"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, RefreshCw, Save, Trash2 } from "lucide-react";
import type { CommissionStatus, OrderRecord, OrderStatus, SiteSettings } from "@/lib/store";

const ORDER_STATUSES: OrderStatus[] = [
  "WAITING_DP",
  "IN_QUEUE",
  "SKETCHING",
  "RENDERING",
  "DONE",
  "CANCELLED",
];

export default function AdminPage() {
  const [pin, setPin] = useState("");
  const [authed, setAuthed] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [settings, setSettings] = useState<SiteSettings>({
    status: "OPEN",
    slotsAvailable: 4,
    maxSlots: 5,
    announcement: "",
  });
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [savedNotice, setSavedNotice] = useState("");

  const loadData = async (currentPin: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin", {
        headers: { "x-admin-pin": currentPin },
      });
      if (!res.ok) {
        setError("PIN salah. Default PIN: inaan8000");
        setAuthed(false);
        return;
      }
      const data = await res.json();
      setSettings(data.settings);
      setOrders(data.orders);
      setAuthed(true);
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-pin": pin,
      },
      body: JSON.stringify({ settings }),
    });
    if (res.ok) {
      const data = await res.json();
      setSettings(data.settings);
      setSavedNotice("Pengaturan tersimpan!");
      setTimeout(() => setSavedNotice(""), 2000);
    }
  };

  const handleOrderStatus = async (orderId: string, status: OrderStatus) => {
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-pin": pin,
      },
      body: JSON.stringify({ orderId, status }),
    });
    if (res.ok) {
      const data = await res.json();
      setOrders(data.orders);
    }
  };

  const handleDeleteOrder = async (id: string) => {
    const res = await fetch(`/api/admin?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { "x-admin-pin": pin },
    });
    if (res.ok) {
      const data = await res.json();
      setOrders(data.orders);
    }
  };

  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0b0c] px-4 text-white">
        <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#141416] p-6 shadow-2xl">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#800000] text-white">
              <Lock className="h-4 w-4" />
            </span>
            <div>
              <h1 className="font-display text-lg font-bold">INAAN Admin</h1>
              <p className="text-xs text-white/60">Kelola slot & status antrian komisi</p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadData(pin);
            }}
            className="mt-5 space-y-4"
          >
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-white/60">
                Admin PIN
              </label>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Masukkan PIN (default: inaan8000)"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#800000]"
              />
            </div>

            {error && <p className="text-xs font-semibold text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#800000] py-2.5 text-sm font-bold text-white transition hover:bg-[#9e1111]"
            >
              {loading ? "Memeriksa..." : "Masuk Dashboard"}
            </button>
          </form>

          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-1.5 text-xs text-white/60 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Web Utama
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] transition hover:border-[#800000]"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="font-display text-2xl font-bold">INAAN — Artist Admin</h1>
              <p className="text-xs text-[var(--text-muted)]">
                Kelola status komisi, jumlah slot, dan progres antrian klien.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => loadData(pin)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-bold transition hover:border-[#800000]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>

        {/* Batch Settings */}
        <form
          onSubmit={handleSaveSettings}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Pengaturan Batch & Slot</h2>
            {savedNotice && (
              <span className="text-xs font-bold text-emerald-600">{savedNotice}</span>
            )}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Commission Status
              </label>
              <select
                value={settings.status}
                onChange={(e) =>
                  setSettings({ ...settings, status: e.target.value as CommissionStatus })
                }
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-sm font-semibold"
              >
                <option value="OPEN">OPEN</option>
                <option value="WAITLIST">WAITLIST</option>
                <option value="CLOSED">CLOSED</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Slots Available
              </label>
              <input
                type="number"
                min={0}
                value={settings.slotsAvailable}
                onChange={(e) =>
                  setSettings({ ...settings, slotsAvailable: Number(e.target.value) })
                }
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Max Slots
              </label>
              <input
                type="number"
                min={1}
                value={settings.maxSlots}
                onChange={(e) =>
                  setSettings({ ...settings, maxSlots: Number(e.target.value) })
                }
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Announcement Text
            </label>
            <input
              type="text"
              value={settings.announcement}
              onChange={(e) => setSettings({ ...settings, announcement: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#800000] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#640000]"
          >
            <Save className="h-3.5 w-3.5" />
            Simpan Pengaturan
          </button>
        </form>

        {/* Orders Table */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold">Daftar Pesanan ({orders.length})</h2>
          <div className="mt-4 space-y-4">
            {orders.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">Belum ada pesanan masuk.</p>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-[#111111] px-2 py-0.5 font-mono text-xs font-bold text-white">
                          #{ord.code}
                        </span>
                        <span className="font-bold">{ord.clientName}</span>
                        <span className="text-xs text-[var(--text-muted)]">
                          ({ord.contactPlatform}: {ord.contactHandle})
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-medium text-[#800000]">
                        {ord.style} • {ord.crop} • {ord.background}
                        {ord.addons.length > 0 ? ` • Add-ons: ${ord.addons.join(", ")}` : ""}
                      </p>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">
                        Estimasi: <strong>{ord.currency} {ord.estimatedTotal.toLocaleString()}</strong>{" "}
                        (DP 50%: {ord.currency} {ord.dpAmount.toLocaleString()})
                      </p>
                      {ord.referenceLink && (
                        <p className="mt-1 text-xs">
                          Ref:{" "}
                          <a
                            href={ord.referenceLink}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#800000] underline"
                          >
                            {ord.referenceLink}
                          </a>
                        </p>
                      )}
                      {ord.notes && (
                        <p className="mt-1 text-xs text-[var(--text-muted)]">
                          Catatan: {ord.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={ord.status}
                        onChange={(e) =>
                          handleOrderStatus(ord.id, e.target.value as OrderStatus)
                        }
                        className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-bold"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => handleDeleteOrder(ord.id)}
                        title="Hapus pesanan"
                        className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1.5 text-red-600 transition hover:bg-red-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

