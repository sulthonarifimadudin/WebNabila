import { NextRequest, NextResponse } from "next/server";
import {
  deleteOrderInStore,
  getStoreData,
  OrderStatus,
  updateOrderStatusInStore,
  updateSettingsInStore,
} from "@/lib/store";

export const dynamic = "force-dynamic";

function isAuthorized(req: NextRequest) {
  const expected = process.env.ADMIN_PIN || "inaan8000";
  const provided = req.headers.get("x-admin-pin") || "";
  return provided === expected;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "PIN tidak valid." }, { status: 401 });
  }
  try {
    const store = await getStoreData();
    return NextResponse.json(store);
  } catch (err) {
    console.error("GET /api/admin error:", err);
    return NextResponse.json({ error: "Gagal memuat data admin." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "PIN tidak valid." }, { status: 401 });
  }
  try {
    const body = await req.json();
    let store;

    if (body.settings) {
      store = await updateSettingsInStore(body.settings);
    }

    if (body.orderId && body.status) {
      store = await updateOrderStatusInStore(body.orderId, body.status as OrderStatus);
    }

    if (!store) {
      store = await getStoreData();
    }

    return NextResponse.json(store);
  } catch (err) {
    console.error("PATCH /api/admin error:", err);
    return NextResponse.json({ error: "Gagal memperbarui data." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "PIN tidak valid." }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }
  try {
    const store = await deleteOrderInStore(id);
    return NextResponse.json(store);
  } catch (err) {
    console.error("DELETE /api/admin error:", err);
    return NextResponse.json({ error: "Gagal menghapus pesanan." }, { status: 500 });
  }
}
