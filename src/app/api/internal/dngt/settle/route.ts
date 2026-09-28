import { NextResponse } from "next/server";
import { processDngtSettlementQueue } from "@/lib/server/dngt-settlement-worker";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function isAuthorized(request: Request): boolean {
  const cronSecret = process.env.CRON_SECRET;
  const settlementSecret =
    process.env.DNGT_SETTLEMENT_CRON_SECRET;

  const authorization =
    request.headers.get("authorization");

  const customSecret =
    request.headers.get("x-dngt-settlement-secret");

  // Vercel Cron
  if (
    cronSecret &&
    authorization === `Bearer ${cronSecret}`
  ) {
    return true;
  }

  // Existing internal/manual trigger
  if (
    settlementSecret &&
    customSecret === settlementSecret
  ) {
    return true;
  }

  return false;
}

async function handleSettlement(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const result =
      await processDngtSettlementQueue(10);

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (error) {
    console.error(
      "[DNGT settlement] Queue processing failed:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Settlement worker failed",
      },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  return handleSettlement(request);
}

export async function POST(request: Request) {
  return handleSettlement(request);
}
