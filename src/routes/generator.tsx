import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { KeyRound, Lock, ShieldAlert, ArrowLeft, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { VisualGeneratorWorkspace } from "@/components/generator/visual-generator-workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdmin, ADMIN_STORAGE_KEY } from "@/hooks/use-admin";
import { unlockAdminSession } from "@/lib/cms.functions";
import { useServerFn } from "@tanstack/react-start";

export const Route = createFileRoute("/generator")({
  head: () => ({
    meta: [
      { title: "Exercise Visual Generator (Admin Only) — Auctus Performance" },
      {
        name: "description",
        content:
          "Internal creator tool for tailoring and exporting individualized exercise form visuals for Auctus Performance.",
      },
    ],
  }),
  component: VisualGeneratorRouteComponent,
});

function VisualGeneratorRouteComponent() {
  const { isAdmin, ready, isAuthenticated, user, toggleAdminMode } = useAdmin();
  const unlockFn = useServerFn(unlockAdminSession);
  const [passkey, setPasskey] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!ready) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-background">
        <Loader2 className="size-6 animate-spin text-brand-amber" />
      </div>
    );
  }

  // Strictly gate the generator: only render if isAdmin is true
  if (!isAdmin) {
    async function handleUnlock(e: FormEvent) {
      e.preventDefault();
      if (!passkey.trim()) return;
      setBusy(true);
      setErrorMsg(null);
      try {
        const res = await unlockFn({ data: { passkey: passkey.trim() } });
        if (res.token) {
          sessionStorage.setItem(ADMIN_STORAGE_KEY, res.token);
          toggleAdminMode(true);
          toast.success("Administrator access verified");
        } else {
          setErrorMsg("Incorrect administrator passkey. Verify your credentials.");
        }
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : "Failed to verify admin passkey");
      } finally {
        setBusy(false);
      }
    }

    return (
      <div className="flex min-h-[75vh] items-center justify-center bg-background px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-border bg-surface/80 p-6 text-center shadow-2xl backdrop-blur-md sm:p-8">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10 text-brand-amber">
            <Lock className="size-6" />
          </div>

          <span className="mt-4 inline-block font-mono text-[0.68rem] uppercase tracking-wider text-muted-foreground">
            Restricted Area
          </span>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Admin Access Required
          </h1>
          <p className="mt-2 text-xs text-muted-foreground">
            The Exercise Visual Generator is an internal creator tool strictly reserved for verified
            Auctus Performance administrators.
          </p>

          {isAuthenticated ? (
            <div className="mt-6 rounded-xl border border-border/60 bg-background/60 p-4 text-left">
              <p className="text-xs text-muted-foreground">
                Signed in as: <strong className="text-foreground">{user?.email}</strong>
              </p>
              <p className="mt-1 text-[0.68rem] text-muted-foreground">
                Enter your Auctus administrator passkey below to unlock generator privileges.
              </p>
              <form onSubmit={handleUnlock} className="mt-3 space-y-2">
                <Input
                  type="password"
                  value={passkey}
                  onChange={(e) => setPasskey(e.target.value)}
                  placeholder="Enter administrator passkey"
                  className="h-9 text-xs"
                />
                {errorMsg && <p className="text-[0.68rem] text-rose-400">{errorMsg}</p>}
                <Button
                  type="submit"
                  disabled={busy || !passkey.trim()}
                  className="w-full h-9 bg-brand-amber font-medium text-slate-950 hover:bg-brand-amber/90"
                >
                  {busy ? <Loader2 className="size-3.5 animate-spin" /> : "Unlock Generator"}
                </Button>
              </form>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              <Button asChild variant="hero" className="w-full">
                <Link to="/auth" search={{ mode: "signin" }}>
                  Sign in with Admin Account
                </Link>
              </Button>
              <div className="rounded-xl border border-border/60 bg-background/60 p-4 text-left">
                <p className="text-[0.68rem] text-muted-foreground">
                  Or enter administrator passkey directly:
                </p>
                <form onSubmit={handleUnlock} className="mt-2 space-y-2">
                  <Input
                    type="password"
                    value={passkey}
                    onChange={(e) => setPasskey(e.target.value)}
                    placeholder="Administrator passkey"
                    className="h-9 text-xs"
                  />
                  {errorMsg && <p className="text-[0.68rem] text-rose-400">{errorMsg}</p>}
                  <Button
                    type="submit"
                    disabled={busy || !passkey.trim()}
                    className="w-full h-9 bg-brand-amber font-medium text-slate-950 hover:bg-brand-amber/90"
                  >
                    {busy ? <Loader2 className="size-3.5 animate-spin" /> : "Verify Passkey"}
                  </Button>
                </form>
              </div>
            </div>
          )}

          <div className="mt-6 border-t border-border/60 pt-4">
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="gap-1.5 text-xs text-muted-foreground"
            >
              <Link to="/">
                <ArrowLeft className="size-3.5" />
                Return to Home
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // User is authenticated and verified Admin
  return (
    <div>
      <div className="flex items-center justify-between border-b border-amber-500/20 bg-amber-500/10 px-4 py-1.5 text-xs text-amber-300 sm:px-8">
        <span className="flex items-center gap-2 font-mono text-[0.68rem]">
          <span className="size-1.5 rounded-full bg-emerald-400" />
          Admin Mode Active ({user?.email ?? "Verified Administrator"})
        </span>
        <button
          onClick={() => toggleAdminMode(false)}
          className="text-[0.68rem] underline hover:text-white"
        >
          Exit Admin Mode
        </button>
      </div>
      <VisualGeneratorWorkspace />
    </div>
  );
}
