import { type NextRequest, NextResponse } from "next/server";
import { Redis } from "@upstash/redis";

const PI_API_BASE = "https://api.minepi.com";

// KV client — uses KV_REST_API_URL + KV_REST_API_TOKEN from Vercel env
const redis = new Redis({
  url: process.env.KV_REST_API_URL ?? "",
  token: process.env.KV_REST_API_TOKEN ?? "",
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { paymentId, txid, intentId, investorName, amount } = body as {
      paymentId?: string;
      txid?: string;
      intentId?: string;
      investorName?: string;
      amount?: number;
    };

    if (!paymentId || typeof paymentId !== "string") {
      return NextResponse.json({ error: "paymentId is required" }, { status: 400 });
    }
    if (!txid || typeof txid !== "string") {
      return NextResponse.json({ error: "txid is required" }, { status: 400 });
    }

    const apiKey = process.env.PI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Server misconfiguration: PI_API_KEY missing" },
        { status: 500 }
      );
    }

    // ── 1. Tell Pi Platform the payment is complete ────────────────────────────
    const piRes = await fetch(
      `${PI_API_BASE}/v2/payments/${paymentId}/complete`,
      {
        method: "POST",
        headers: {
          Authorization: `Key ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ txid }),
      }
    );

    const ct = piRes.headers.get("content-type") ?? "";
    const piData = ct.includes("application/json")
      ? await piRes.json()
      : await piRes.text();

    if (!piRes.ok) {
      console.error("[payment/complete] Pi Platform error:", piRes.status, piData);
      return NextResponse.json(
        { error: "Pi Platform completion failed", detail: piData },
        { status: piRes.status }
      );
    }

    // ── 2. Persist transaction record in KV / Redis ────────────────────────────
    const record = {
      paymentId,
      txid,
      intentId: intentId ?? null,
      investorName: investorName ?? null,
      amount: amount ?? null,
      status: "completed",
      completedAt: new Date().toISOString(),
      network: process.env.NETWORK ?? "testnet",
      appName: process.env.APP_NAME ?? "Investments",
    };

    // Store by paymentId — no expiry so records are permanent
    if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
      await redis.set(`tx:${paymentId}`, JSON.stringify(record));
      // Also index by intentId for fast lookups
      if (intentId) {
        await redis.set(`intent:${intentId}:tx`, paymentId);
      }
    }

    return NextResponse.json({ success: true, payment: piData, record }, { status: 200 });
  } catch (err) {
    console.error("[payment/complete] Unexpected error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
