import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/requireAdmin";

/**
 * Disabled per store policy: synthetic/fake customer reviews are not permitted.
 */
export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  return NextResponse.json(
    {
      success: false,
      error: "Fake review seeding is disabled. Only authentic customer reviews are allowed.",
    },
    { status: 410 }
  );
}
