import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, adminSessionCookieOptions } from "@/lib/adminSession";

function clearAdminCookie(response: NextResponse) {
  response.cookies.set({
    ...adminSessionCookieOptions(0),
    name: ADMIN_COOKIE_NAME,
    value: "",
    expires: new Date(0),
  });
  return response;
}

export async function POST() {
  return clearAdminCookie(
    NextResponse.json({
      success: true,
      message: "Logged out successfully.",
    })
  );
}

// Reject GET so cross-site images/links cannot force-logout an admin (CSRF).
export async function GET() {
  return NextResponse.json(
    { success: false, error: "Method Not Allowed. Use POST to log out." },
    { status: 405, headers: { Allow: "POST" } }
  );
}
