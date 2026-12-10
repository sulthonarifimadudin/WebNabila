export type StyleKey = "sketch" | "flat" | "render";
export type CropKey = "headshot" | "bust" | "half" | "knee" | "full";
export type BgKey = "plain" | "medium" | "detail";
export type AddonKey = "commercial" | "detailed_outfit" | "nsfw" | "furry";
export type Currency = "IDR" | "USD";
export type Lang = "id" | "en";

export const STYLES: { key: StyleKey; label: string; descId: string; descEn: string }[] = [
  {
    key: "sketch",
    label: "Sketch",
    descId: "Sketsa rapi dengan shading ringan.",
    descEn: "Clean sketch with light shading.",
  },
  {
    key: "flat",
    label: "Flat Color",
    descId: "Lineart bersih dengan warna dasar rata.",
    descEn: "Clean lineart with flat base colors.",
  },
  {
    key: "render",
    label: "Full Render",
    descId: "Pewarnaan penuh, pencahayaan & detail maksimal.",
    descEn: "Full rendering, lighting & maximum detail.",
  },
];

export const CROPS: {
  key: CropKey;
  label: string;
  prices: Record<StyleKey, { idr: number; usd: number }>;
}[] = [
  {
    key: "headshot",
    label: "Headshot",
    prices: {
      sketch: { idr: 100000, usd: 26 },
      flat: { idr: 140000, usd: 30 },
      render: { idr: 200000, usd: 35 },
    },
  },
  {
    key: "bust",
    label: "Bust Up",
    prices: {
      sketch: { idr: 170000, usd: 31 },
      flat: { idr: 230000, usd: 35 },
      render: { idr: 300000, usd: 40 },
    },
  },
  {
    key: "half",
    label: "Half Body",
    prices: {
      sketch: { idr: 250000, usd: 38 },
      flat: { idr: 340000, usd: 43 },
      render: { idr: 450000, usd: 50 },
    },
  },
  {
    key: "knee",
    label: "Knee Up",
    prices: {
      sketch: { idr: 300000, usd: 48 },
      flat: { idr: 420000, usd: 53 },
      render: { idr: 550000, usd: 60 },
    },
  },
  {
    key: "full",
    label: "Full Body",
    prices: {
      sketch: { idr: 400000, usd: 58 },
      flat: { idr: 520000, usd: 65 },
      render: { idr: 650000, usd: 75 },
    },
  },
];

export const BACKGROUNDS: {
  key: BgKey;
  label: string;
  idr: number;
  usd: number;
  note: string;
}[] = [
  { key: "plain", label: "Plain / Gradation", idr: 0, usd: 0, note: "Free" },
  { key: "medium", label: "Medium Background", idr: 200000, usd: 35, note: "IDR 200k+ / $35+" },
  { key: "detail", label: "Detailed Background", idr: 300000, usd: 50, note: "IDR 300k+ / $50+" },
];

export const ADDONS: {
  key: AddonKey;
  label: string;
  tag: string;
  type: "multiplier" | "percent" | "flat";
  value: number;
  idr?: number;
  usd?: number;
}[] = [
  {
    key: "detailed_outfit",
    label: "Detailed Clothing / Accessories",
    tag: "+80k / $20+",
    type: "flat",
    value: 0,
    idr: 80000,
    usd: 20,
  },
  {
    key: "furry",
    label: "Furry",
    tag: "+20%",
    type: "percent",
    value: 0.2,
  },
  {
    key: "nsfw",
    label: "NSFW Fee",
    tag: "+50%",
    type: "percent",
    value: 0.5,
  },
  {
    key: "commercial",
    label: "Commercial Use",
    tag: "2× Personal",
    type: "multiplier",
    value: 2,
  },
];

export const WHAT_I_DRAW = {
  do: [
    "OC",
    "Fanart",
    "Couple",
    "Illustration",
    "Background",
    "Chibi",
    "Character Sheet",
    "Animal",
    "Yumeship",
    "Furry",
    "BL / GL",
    "NSFW",
  ],
  dont: ["Mecha", "Gore"],
};

export const TOS_CONTENT: Record<Lang, string[]> = {
  id: [
    "Harap kirim semua detail dan referensi sebelum memesan.",
    "DP 50% diperlukan untuk masuk ke dalam waiting list / antrian.",
    "Harga yang tertera hanya untuk penggunaan pribadi. Penggunaan komersial akan dikenakan biaya tambahan sebesar 2× personal use.",
    "Harga yang tertera sudah termasuk latar belakang warna polos sederhana. Latar belakang yang lebih kompleks memerlukan biaya tambahan (akan dibahas langsung).",
    "Maksimal 3× revisi (2 revisi kecil + 1 revisi besar).",
    "Tidak ada refund setelah proses menggambar dimulai.",
    "Pembayaran melalui DANA atau SEABANK.",
    "Hasil akhir akan dikirim melalui Google Drive.",
    "Saya berhak memposting hasil komisi untuk keperluan portofolio.",
    "Estimasi pengerjaan 3 hari – 5 minggu tergantung kompleksitas. Pengerjaan sesuai urutan / antrian.",
  ],
  en: [
    "Please send all details and references before ordering.",
    "50% DP is required to enter the waiting list.",
    "Prices listed are for personal use only. Commercial use will incur an additional 2× personal use.",
    "The listed price includes a simple flat color background. Complex backgrounds require an additional fee (discussed directly).",
    "Max 3 revisions (2 minor revisions + 1 major adjustment).",
    "No refunds once the drawing process has started.",
    "When sending payment via PayPal, you must include your order details in the payment description.",
    "The final artwork will be delivered via Google Drive.",
    "I reserve the right to post the finished artwork on my social media for portfolio purposes.",
    "Estimated completion time is 3 days – 5 weeks, depending on complexity. Orders are done based on queue.",
  ],
};

export function calculateEstimate(params: {
  style: StyleKey;
  crop: CropKey;
  background: BgKey;
  addons: AddonKey[];
  currency: Currency;
}) {
  const cropItem = CROPS.find((c) => c.key === params.crop) ?? CROPS[0];
  const bgItem = BACKGROUNDS.find((b) => b.key === params.background) ?? BACKGROUNDS[0];

  const base = params.currency === "IDR" ? cropItem.prices[params.style].idr : cropItem.prices[params.style].usd;
  const bgFee = params.currency === "IDR" ? bgItem.idr : bgItem.usd;

  let flatFee = 0;
  let percentSum = 0;
  let multiplier = 1;

  for (const key of params.addons) {
    const addon = ADDONS.find((a) => a.key === key);
    if (!addon) continue;
    if (addon.type === "flat") {
      flatFee += params.currency === "IDR" ? (addon.idr ?? 0) : (addon.usd ?? 0);
    } else if (addon.type === "percent") {
      percentSum += addon.value;
    } else if (addon.type === "multiplier") {
      multiplier *= addon.value;
    }
  }

  const personalSubtotal = Math.round((base + bgFee + flatFee) * (1 + percentSum));
  const total = Math.round(personalSubtotal * multiplier);
  const dp = Math.round(total * 0.5);

  return { base, bgFee, flatFee, total, dp };
}

export function formatMoney(amount: number, currency: Currency) {
  if (currency === "IDR") {
    if (amount >= 1000) {
      return `Rp ${amount.toLocaleString("id-ID")}`;
    }
    return `Rp ${amount}`;
  }
  return `$${amount.toLocaleString("en-US")}`;
}

