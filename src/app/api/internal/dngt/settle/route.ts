import { NextResponse } from "next/server";
import { processDngtSettlementQueue } from "@/lib/server/dngt-settlement-worker";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const expectedSecret = process.env.DNGT_SETTLEMENT_CRON_SECRET;

  if (!expectedSecret) {
    console.error(
      "[DNGT settlement] DNGT_SETTLEMENT_CRON_SECRET is not configured",
    );

    return NextResponse.json(
      { error: "Settlement service is not configured" },
      { status: 503 },
    );
  }

  const providedSecret = request.headers.get("x-dngt-settlement-secret");

  if (!providedSecret || providedSecret !== expectedSecret) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const result = await processDngtSettlementQueue(10);

    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch (error) {
    console.error("[DNGT settlement] Worker failed:", error);

    return NextResponse.json(
      {
        ok: false,
        error: "Settlement worker failed",
      },
      { status: 500 },
    );
  }
}
