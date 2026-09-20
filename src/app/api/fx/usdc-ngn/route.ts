import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const response = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=tether&vs_currencies=ngn",
      {
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(10000),
      },
    );

    const text = await response.text();

    console.log("CoinGecko status:", response.status);
    console.log("CoinGecko response:", text);

    if (!response.ok) {
      return NextResponse.json(
        {
          error: "CoinGecko request failed.",
          status: response.status,
          response: text,
        },
        { status: 503 },
      );
    }

    const data = JSON.parse(text);
    const rate = Number(data?.tether?.ngn);

    if (!Number.isFinite(rate) || rate <= 0) {
      return NextResponse.json(
        {
          error: "Invalid FX rate.",
          response: data,
        },
        { status: 503 },
      );
    }

    return NextResponse.json({
      rate,
      currency: "USDC",
      baseCurrency: "NGN",
      source: "coingecko",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("CoinGecko FX error:", error);

    return NextResponse.json(
      {
        error: "FX provider connection failed.",
        details:
          error instanceof Error
            ? error.message
            : String(error),
      },
      { status: 503 },
    );
  }
}