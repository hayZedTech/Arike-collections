import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/supabase/server";
import { SUPPORTED_CURRENCIES } from "@/lib/utils";

export async function GET() {
  const { user, error: authError } = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: authError }, { status: 401 });
  }

  try {
    const res = await fetch("https://open.er-api.com/v6/latest/NGN", {
      next: { revalidate: 0 },
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: "Live exchange rate service unavailable right now." },
        { status: 502 }
      );
    }

    const data = await res.json();
    const apiRates = data?.rates || {};
    const convertedRates = { NGN: 1 };

    for (const curr of SUPPORTED_CURRENCIES) {
      if (curr.code === "NGN") continue;
      const ngnToForeign = Number(apiRates[curr.code]);
      if (ngnToForeign > 0) {
        // Compute NGN per 1 unit of foreign currency cleanly
        const ngnPerUnit = 1 / ngnToForeign;
        convertedRates[curr.code] =
          ngnPerUnit >= 100
            ? Math.round(ngnPerUnit)
            : Number(ngnPerUnit.toFixed(2));
      }
    }

    return NextResponse.json({
      rates: convertedRates,
      updatedAt: data?.time_last_update_utc || new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "Could not reach exchange rate service." },
      { status: 500 }
    );
  }
}
