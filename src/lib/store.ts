import fs from "fs";
import path from "path";

export type CommissionStatus = "OPEN" | "WAITLIST" | "CLOSED";
export type OrderStatus =
  | "WAITING_DP"
  | "IN_QUEUE"
  | "SKETCHING"
  | "RENDERING"
  | "DONE"
  | "CANCELLED";

export interface OrderRecord {
  id: string;
  code: string;
  clientName: string;
  contactPlatform: "WhatsApp" | "Instagram" | "Discord" | "Email";
  contactHandle: string;
  style: string;
  crop: string;
  background: string;
  addons: string[];
  currency: "IDR" | "USD";
  estimatedTotal: number;
  dpAmount: number;
  referenceLink: string;
  notes: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettings {
  status: CommissionStatus;
  slotsAvailable: number;
  maxSlots: number;
  announcement: string;
}

export interface StoreData {
  settings: SiteSettings;
  orders: OrderRecord[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

const DEFAULT_STORE: StoreData = {
  settings: {
    status: "OPEN",
    slotsAvailable: 4,
    maxSlots: 5,
    announcement: "Batch #12 Open — Estimasi pengerjaan 3 hari – 5 minggu sesuai antrian.",
  },
  orders: [
    {
      id: "seed-1",
      code: "IN-001",
      clientName: "Raka A.",
      contactPlatform: "Instagram",
      contactHandle: "@raka_art",
      style: "Full Render",
      crop: "Half Body",
      background: "Medium Background",
      addons: ["Detailed Clothing / Accessories"],
      currency: "IDR",
      estimatedTotal: 730000,
      dpAmount: 365000,
      referenceLink: "https://drive.google.com/...",
      notes: "OC male dengan jaket kulit hitam & pencahayaan dramatis merah.",
      status: "RENDERING",
      createdAt: "2026-12-08T10:00:00.000Z",
      updatedAt: "2026-12-09T14:30:00.000Z",
    },
    {
      id: "seed-2",
      code: "IN-002",
      clientName: "Mika K.",
      contactPlatform: "Discord",
      contactHandle: "mika#4421",
      style: "Flat Color",
      crop: "Bust Up",
      background: "Plain / Gradation",
      addons: ["Furry"],
      currency: "USD",
      estimatedTotal: 42,
      dpAmount: 21,
      referenceLink: "https://drive.google.com/...",
      notes: "Anthro wolf character, confident smirk.",
      status: "SKETCHING",
      createdAt: "2026-12-09T09:15:00.000Z",
      updatedAt: "2026-12-10T01:00:00.000Z",
    },
  ],
};

function ensureStoreFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, JSON.stringify(DEFAULT_STORE, null, 2), "utf-8");
  }
}

function readLocalStore(): StoreData {
  ensureStoreFile();
  const raw = fs.readFileSync(STORE_PATH, "utf-8");
  return JSON.parse(raw) as StoreData;
}

function writeLocalStore(data: StoreData) {
  ensureStoreFile();
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), "utf-8");
}

function getSheetsUrl(): string | undefined {
  const url = process.env.GOOGLE_SHEETS_URL?.trim();
  return url ? url : undefined;
}

async function callSheetsPost(payload: Record<string, unknown>): Promise<StoreData> {
  const url = getSheetsUrl();
  if (!url) throw new Error("GOOGLE_SHEETS_URL is not configured");
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
    redirect: "follow",
  });
  if (!res.ok) {
    throw new Error(`Google Sheets POST failed: ${res.status}`);
  }
  return (await res.json()) as StoreData;
}

export async function getStoreData(): Promise<StoreData> {
  const url = getSheetsUrl();
  if (url) {
    const res = await fetch(url, { cache: "no-store", redirect: "follow" });
    if (!res.ok) {
      throw new Error(`Google Sheets GET failed: ${res.status}`);
    }
    return (await res.json()) as StoreData;
  }
  return readLocalStore();
}

export async function createOrderInStore(
  orderInput: Omit<OrderRecord, "id" | "code" | "status" | "createdAt" | "updatedAt">
): Promise<OrderRecord> {
  const current = await getStoreData();
  const nextNum =
    current.orders.reduce((max, o) => {
      const m = o.code.match(/IN-(\d+)/);
      return m ? Math.max(max, parseInt(m[1], 10)) : max;
    }, 0) + 1;

  const code = `IN-${String(nextNum).padStart(3, "0")}`;
  const now = new Date().toISOString();

  const newOrder: OrderRecord = {
    ...orderInput,
    id: `ord-${Date.now()}`,
    code,
    status: "WAITING_DP",
    createdAt: now,
    updatedAt: now,
  };

  if (getSheetsUrl()) {
    await callSheetsPost({ action: "createOrder", order: newOrder });
  } else {
    current.orders.unshift(newOrder);
    writeLocalStore(current);
  }

  return newOrder;
}

export async function updateOrderStatusInStore(
  orderId: string,
  status: OrderStatus
): Promise<StoreData> {
  if (getSheetsUrl()) {
    return callSheetsPost({ action: "updateOrderStatus", orderId, status });
  }
  const store = readLocalStore();
  const idx = store.orders.findIndex((o) => o.id === orderId);
  if (idx !== -1) {
    store.orders[idx].status = status;
    store.orders[idx].updatedAt = new Date().toISOString();
  }
  writeLocalStore(store);
  return store;
}

export async function deleteOrderInStore(orderId: string): Promise<StoreData> {
  if (getSheetsUrl()) {
    return callSheetsPost({ action: "deleteOrder", orderId });
  }
  const store = readLocalStore();
  store.orders = store.orders.filter((o) => o.id !== orderId);
  writeLocalStore(store);
  return store;
}

export async function updateSettingsInStore(
  partial: Partial<SiteSettings>
): Promise<StoreData> {
  const current = await getStoreData();
  const merged: SiteSettings = { ...current.settings, ...partial };
  if (getSheetsUrl()) {
    return callSheetsPost({ action: "updateSettings", settings: merged });
  }
  current.settings = merged;
  writeLocalStore(current);
  return current;
}

export function maskClientName(name: string): string {
  const trimmed = name.trim();
  if (trimmed.length <= 2) return trimmed[0] + "***";
  const parts = trimmed.split(/\s+/);
  return parts
    .map((p) => (p.length <= 2 ? p[0] + "*" : p.slice(0, 2) + "***"))
    .join(" ");
}
