import type { NextRequest } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  verifyAdminSessionToken,
  type AdminSessionPayload,
} from "./adminSession";
import { unauthorized, forbidden } from "./http";

function readCookie(cookieHeader: string, name: string): string | undefined {
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const [rawName, ...rest] = part.trim().split("=");
    if (rawName === name) {
      return rest.join("=");
    }
  }
  return undefined;
}

export type AdminRoleTier = "Super Admin" | "Fulfillment Staff" | "Catalog Manager" | "Support Staff";

export async function getAdminSession(
  request: Request | NextRequest
): Promise<AdminSessionPayload | null> {
  const fromNext =
    "cookies" in request && typeof request.cookies?.get === "function"
      ? request.cookies.get(ADMIN_COOKIE_NAME)?.value
      : undefined;
  const token = fromNext || readCookie(request.headers.get("cookie") || "", ADMIN_COOKIE_NAME);
  return verifyAdminSessionToken(token);
}

export async function requireAdmin(request: Request | NextRequest) {
  const session = await getAdminSession(request);
  if (!session) {
    return { ok: false as const, session: null, response: unauthorized() };
  }
  return { ok: true as const, session, response: null };
}

/**
 * Role-Based Access Control (RBAC) guard.
 * Super Admin always has universal permissions.
 */
export async function requireRole(
  request: Request | NextRequest,
  allowedRoles: (AdminRoleTier | string)[]
) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth;

  const userRole = auth.session.role || "Super Admin";
  // Super Admin has unrestricted bypass
  if (userRole === "Super Admin" || userRole === "SUPER_ADMIN" || allowedRoles.includes(userRole)) {
    return { ok: true as const, session: auth.session, response: null };
  }

  return {
    ok: false as const,
    session: auth.session,
    response: forbidden(`Access Denied: Requires one of [${allowedRoles.join(", ")}]. Current tier: ${userRole}`),
  };
}

export async function requireSuperAdmin(request: Request | NextRequest) {
  return requireRole(request, ["Super Admin", "SUPER_ADMIN"]);
}

export async function requireFulfillmentStaff(request: Request | NextRequest) {
  return requireRole(request, ["Super Admin", "SUPER_ADMIN", "Fulfillment Staff", "FULFILLMENT_STAFF"]);
}
