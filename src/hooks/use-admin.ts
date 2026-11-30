import { useEffect, useState } from "react";
import { useAuth } from "./use-auth";

export const ADMIN_STORAGE_KEY = "auctus_admin_session_token";
export const ADMIN_MODE_KEY = "auctus_admin_mode_enabled";

// Verified administrator emails
const ADMIN_EMAILS = new Set(["cameronliu898@gmail.com"]);

export function useAdmin() {
  const { session, ready } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!ready) {
      setIsAdmin(false);
      return;
    }

    const email = session?.user?.email?.toLowerCase();
    const isOwnerEmail = email ? ADMIN_EMAILS.has(email) : false;
    const isAppRoleAdmin = session?.user?.app_metadata?.["role"] === "admin";
    const isMetaAdmin = session?.user?.user_metadata?.["role"] === "admin";
    const hasAdminToken =
      typeof window !== "undefined" && Boolean(window.sessionStorage?.getItem(ADMIN_STORAGE_KEY));

    setIsAdmin(Boolean(isOwnerEmail || isAppRoleAdmin || isMetaAdmin || hasAdminToken));
  }, [session, ready]);

  const toggleAdminMode = (enabled: boolean) => {
    if (typeof window !== "undefined") {
      if (enabled) {
        window.localStorage.setItem(ADMIN_MODE_KEY, "true");
      } else {
        window.localStorage.removeItem(ADMIN_MODE_KEY);
        window.sessionStorage.removeItem(ADMIN_STORAGE_KEY);
      }
      setIsAdmin(enabled);
    }
  };

  return {
    isAdmin,
    ready,
    isAuthenticated: Boolean(session?.user),
    user: session?.user ?? null,
    toggleAdminMode,
  };
}
