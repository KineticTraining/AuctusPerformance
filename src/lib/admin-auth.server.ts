import { getRequest } from "@tanstack/react-start/server";

const ADMIN_EMAILS = new Set(["cameronliu898@gmail.com"]);

export async function verifyJwtIsAdmin(token: string): Promise<boolean> {
  if (!token || token.split(".").length !== 3) return false;
  const SUPABASE_URL = process.env["SUPABASE_URL"];
  const SUPABASE_PUBLISHABLE_KEY = process.env["SUPABASE_PUBLISHABLE_KEY"];

  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
    const { decodeMockJwt } = await import("./mock-supabase");
    const claims = decodeMockJwt(token);
    const email = typeof claims?.email === "string" ? claims.email.toLowerCase() : "";
    const metaRole =
      typeof claims?.user_metadata === "object" && claims.user_metadata
        ? (claims.user_metadata as Record<string, unknown>)["role"]
        : undefined;
    return Boolean((email && ADMIN_EMAILS.has(email)) || metaRole === "admin");
  }

  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
  const { data } = await supabase.auth.getClaims(token);
  const claims = data?.claims as Record<string, unknown> | undefined;
  const email = typeof claims?.["email"] === "string" ? claims["email"].toLowerCase() : "";
  const appMeta = claims?.["app_metadata"] as Record<string, unknown> | undefined;
  return Boolean((email && ADMIN_EMAILS.has(email)) || appMeta?.["role"] === "admin");
}

export async function assertAdminAuthorization(opts: {
  adminToken?: string | undefined;
  accessToken?: string | undefined;
  errorMessage?: string;
}): Promise<void> {
  if (opts.adminToken) {
    const { verifyAdminSessionToken } = await import("./cms-store.server");
    if (verifyAdminSessionToken(opts.adminToken)) {
      return;
    }
  }

  let bearerFromHeader: string | undefined;
  try {
    const request = getRequest();
    const authHeader = request?.headers?.get("authorization");
    bearerFromHeader = authHeader?.startsWith("Bearer ")
      ? authHeader.slice("Bearer ".length).trim()
      : undefined;
  } catch {
    // Outside active HTTP request context (e.g., direct server test calls)
  }

  const jwt = opts.accessToken || bearerFromHeader;
  if (jwt && (await verifyJwtIsAdmin(jwt))) {
    return;
  }

  throw new Error(opts.errorMessage ?? "Admin authorization required for this operation.");
}
