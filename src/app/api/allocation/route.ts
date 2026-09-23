import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/require-admin";

export async function GET() {
  try {
    await requireAdmin();

    return NextResponse.json({
      success: true,
      data: null,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unauthorized";

    if (message === "UNAUTHORIZED") {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorized",
        },
        { status: 401 },
      );
    }

    if (message === "FORBIDDEN") {
      return NextResponse.json(
        {
          success: false,
          error: "Forbidden",
        },
        { status: 403 },
      );
    }

    if (message === "MFA_REQUIRED") {
      return NextResponse.json(
        {
          success: false,
          error: "MFA required",
        },
        { status: 403 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
      },
      { status: 500 },
    );
  }
}