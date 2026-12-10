"use client";

import { Ban, CheckCircle2, CreditCard, FileText, FolderCheck, Send } from "lucide-react";
import { Lang, TOS_CONTENT, WHAT_I_DRAW } from "@/data/commission";

interface TosAndDoDontSectionProps {
  lang: Lang;
  setLang: (l: Lang) => void;
}

export function TosAndDoDontSection({ lang, setLang }: TosAndDoDontSectionProps) {
  const steps =
    lang === "id"
      ? [
          { icon: Send, title: "1. Kirim Brief", desc: "Isi form order & sertakan referensi." },
          { icon: CreditCard, title: "2. DP 50%", desc: "Bayar DP untuk masuk antrian." },
          { icon: FileText, title: "3. Sketch & Revisi", desc: "Maks. 2 revisi kecil + 1 besar." },
          { icon: FolderCheck, title: "4. Selesai", desc: "File HD dikirim via Google Drive." },
        ]
      : [
          { icon: Send, title: "1. Send Brief", desc: "Fill order form & attach references." },
          { icon: CreditCard, title: "2. 50% DP", desc: "Pay DP to enter the waiting list." },
          { icon: FileText, title: "3. Sketch & Revision", desc: "Max 2 minor + 1 major revision." },
          { icon: FolderCheck, title: "4. Delivery", desc: "Final artwork sent via Google Drive." },
        ];

  return (
    <section id="tos" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      {/* What I Draw */}
      <div className="grid gap-6 md:grid-cols-12">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm md:col-span-8">
          <div className="flex items-center gap-2 text-[var(--accent-text)]">
            <CheckCircle2 className="h-5 w-5" />
            <h3 className="font-display text-xl font-bold text-[var(--text)]">
              What I Draw — <span className="text-[var(--accent-text)]">DO</span>
            </h3>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {WHAT_I_DRAW.do.map((item) => (
              <span
                key={item}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3.5 py-1.5 text-xs font-semibold transition hover:border-[#800000]"
              >
                ✓ {item}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#800000]/40 bg-[#111111] p-6 text-white shadow-sm md:col-span-4">
          <div className="flex items-center gap-2 text-[#ff6b6b]">
            <Ban className="h-5 w-5" />
            <h3 className="font-display text-xl font-bold">DON&apos;T</h3>
          </div>
          <p className="mt-1 text-xs text-white/60">
            {lang === "id"
              ? "Mohon maaf, belum menerima kategori berikut:"
              : "Sorry, I currently do not accept:"}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {WHAT_I_DRAW.dont.map((item) => (
              <span
                key={item}
                className="rounded-xl border border-[#800000] bg-[#800000]/30 px-3.5 py-1.5 text-xs font-bold text-white"
              >
                ✕ {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Order Flow */}
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((st) => {
          const Icon = st.icon;
          return (
            <div
              key={st.title}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--maroon-soft)] text-[var(--accent-text)]">
                <Icon className="h-4 w-4" />
              </span>
              <h4 className="mt-3 font-display text-sm font-bold">{st.title}</h4>
              <p className="mt-1 text-xs text-[var(--text-muted)]">{st.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Terms of Service */}
      <div className="mt-10 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-text)]">
              Guidelines & Payment
            </span>
            <h3 className="font-display text-2xl font-bold">Terms of Service</h3>
          </div>
          <div className="flex w-fit rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setLang("id")}
              className={`rounded-lg px-3 py-1.5 transition ${
                lang === "id" ? "bg-[#800000] text-white" : "text-[var(--text-muted)]"
              }`}
            >
              Bahasa Indonesia
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`rounded-lg px-3 py-1.5 transition ${
                lang === "en" ? "bg-[#800000] text-white" : "text-[var(--text-muted)]"
              }`}
            >
              English
            </button>
          </div>
        </div>

        <ol className="mt-6 grid gap-3 sm:grid-cols-2">
          {TOS_CONTENT[lang].map((rule, idx) => (
            <li
              key={idx}
              className="flex gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-3.5 text-sm"
            >
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800000] text-xs font-bold text-white">
                {idx + 1}
              </span>
              <span className="leading-relaxed text-[var(--text)]">{rule}</span>
            </li>
          ))}
        </ol>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-5 text-xs text-[var(--text-muted)]">
          <div>
            <span className="font-bold text-[var(--text)]">Payment Methods:</span> DANA • SeaBank
            (ID) • PayPal (International)
          </div>
          <div>
            <span className="font-bold text-[var(--text)]">Delivery:</span> Google Drive (HD PNG)
          </div>
        </div>
      </div>
    </section>
  );
}

