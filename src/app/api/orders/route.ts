import { NextRequest, NextResponse } from "next/server";
import { createOrderInStore, getStoreData, maskClientName } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const store = await getStoreData();
    const publicQueue = store.orders
      .filter((o) => o.status !== "CANCELLED")
      .map((o) => ({
        id: o.id,
        code: o.code,
        clientInitial: maskClientName(o.clientName),
        style: o.style,
        crop: o.crop,
        background: o.background,
        status: o.status,
        createdAt: o.createdAt,
        updatedAt: o.updatedAt,
      }));

    return NextResponse.json({
      settings: store.settings,
      queue: publicQueue,
    });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json({ error: "Gagal memuat data antrian." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      clientName,
      contactPlatform,
      contactHandle,
      style,
      crop,
      background,
      addons,
      currency,
      estimatedTotal,
      dpAmount,
      referenceLink,
      notes,
    } = body;

    if (!clientName || !contactHandle || !style || !crop) {
      return NextResponse.json(
        { error: "Nama, kontak, style, dan crop wajib diisi." },
        { status: 400 }
      );
    }

    const newOrder = await createOrderInStore({
      clientName: String(clientName).trim(),
      contactPlatform: contactPlatform || "Instagram",
      contactHandle: String(contactHandle).trim(),
      style: String(style),
      crop: String(crop),
      background: String(background || "Plain / Gradation"),
      addons: Array.isArray(addons) ? addons : [],
      currency: currency === "USD" ? "USD" : "IDR",
      estimatedTotal: Number(estimatedTotal) || 0,
      dpAmount: Number(dpAmount) || 0,
      referenceLink: String(referenceLink || "").trim(),
      notes: String(notes || "").trim(),
    });

    const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
    if (webhookUrl) {
      fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: `🎨 **New Commission Order [${newOrder.code}]**\n**Client:** ${newOrder.clientName} (${newOrder.contactPlatform}: ${newOrder.contactHandle})\n**Spec:** ${newOrder.style} • ${newOrder.crop} • ${newOrder.background}\n**Add-ons:** ${newOrder.addons.join(", ") || "None"}\n**Estimate:** ${newOrder.currency} ${newOrder.estimatedTotal.toLocaleString()} (DP 50%: ${newOrder.dpAmount.toLocaleString()})\n**Ref:** ${newOrder.referenceLink || "-"}\n**Notes:** ${newOrder.notes || "-"}`,
        }),
      }).catch(() => {});
    }

    return NextResponse.json({
      order: {
        code: newOrder.code,
        status: newOrder.status,
        estimatedTotal: newOrder.estimatedTotal,
        dpAmount: newOrder.dpAmount,
        currency: newOrder.currency,
      },
    });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json({ error: "Gagal memproses pesanan." }, { status: 500 });
  }
}
