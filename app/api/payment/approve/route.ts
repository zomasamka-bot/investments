/**
 * POST /api/payment/approve
 *
 * Server-side proxy. Receives { paymentId } from the client
 * (forwarded from Pi SDK onReadyForServerApproval callback),
 * then calls the Pi Platform approve endpoint using PI_API_KEY.
 * The API key never leaves the server.
 */
import { NextRequest, NextResponse } from "next/server";

const PI_API_BASE = "https://api.minepi.com";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { paymentId } = body as { paymentId?: string };

    if (!paymentId || typeof paymentId !== "string") {
      return NextResponse.json(
        { error: "paymentId is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.PI_API_KEY;
    if (!apiKey) {
      console.error("[payment/approve] PI_API_KEY is not configured");
      return NextResponse.json(
        { error: "Server misconfiguration: PI_API_KEY missing" },
        { status: 500 }
      );
    }

    const piRes = await fetch(
      `${PI_API_BASE}/v2/payments/${paymentId}/approve`,
      {
        method: "POST",
        headers: {
          Authorization: `Key ${apiKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    const ct = piRes.headers.get("content-type") ?? "";
    const data = ct.includes("application/json")
      ? await piRes.json()
      : await piRes.text();

    if (!piRes.ok) {
      console.error("[payment/approve] Pi Platform error:", piRes.status, data);
      return NextResponse.json(
        { error: "Pi Platform approval failed", detail: data },
        { status: piRes.status }
      );
    }

    return NextResponse.json({ success: true, payment: data }, { status: 200 });
  } catch (err) {
    console.error("[payment/approve] Unexpected error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
