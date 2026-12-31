import type { NextRequest } from "next/server";

/**
 * Optional lightweight admin guard for write endpoints.
 * - When `ADMIN_API_KEY` is unset/empty (default local starter mode), requests are allowed.
 * - When `ADMIN_API_KEY` is set in production, requests must pass matching
 *   `x-admin-key` header (or cookie `oneaux_admin_key`).
 *
 * Replace this with your preferred auth provider (NextAuth, Clerk, Supabase Auth)
 * before opening the dashboard to multiple team members.
 */
export function isAdminAuthorized(req: NextRequest): boolean {
  const configuredKey = process.env.ADMIN_API_KEY?.trim();
  if (!configuredKey) return true;

  const headerKey = req.headers.get("x-admin-key")?.trim();
  const cookieKey = req.cookies.get("oneaux_admin_key")?.value?.trim();
  return headerKey === configuredKey || cookieKey === configuredKey;
}
