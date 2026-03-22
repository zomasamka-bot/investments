import { type NextRequest, NextResponse } from "next/server";
import { Redis } from "@upstash/redis";

const redis = new Redis({
  url: process.env.KV_REST_API_URL ?? "",
  token: process.env.KV_REST_API_TOKEN ?? "",
});

// GET /api/transactions/[id]
// [id] can be a paymentId (tx:paymentId) or intentId (intent:intentId:tx)
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    if (!id) {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }

    if (!process.env.KV_REST_API_URL || !process.env.KV_REST_API_TOKEN) {
      return NextResponse.json({ error: "KV not configured" }, { status: 500 });
    }

    // Try direct paymentId lookup first
    let raw = await redis.get<string>(`tx:${id}`);

    // If not found, try intentId index
    if (!raw) {
      const paymentId = await redis.get<string>(`intent:${id}:tx`);
      if (paymentId) {
        raw = await redis.get<string>(`tx:${paymentId}`);
      }
    }

    if (!raw) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }

    const record = typeof raw === "string" ? JSON.parse(raw) : raw;
    return NextResponse.json({ record }, { status: 200 });
  } catch (err) {
    console.error("[transactions/get] Error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
