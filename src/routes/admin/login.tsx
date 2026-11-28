import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Lock } from "lucide-react";
import { toast, Toaster } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginFn } from "@/functions/auth";

export const Route = createFileRoute("/admin/login")({
  component: LoginPage,
  head: () => ({
    meta: [
      { name: "robots", content: "noindex, nofollow" },
      { title: "Admin Login — Rishi Charadva" },
    ],
  }),
});

function LoginPage() {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await loginFn({ data: { password } });
      if (typeof window !== "undefined") {
        sessionStorage.setItem("admin_tab_unlocked", "1");
      }
      await navigate({ to: "/admin" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/60 px-4 font-sans text-foreground antialiased">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-background p-8 shadow-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-xl bg-accent/10 text-accent">
            <Lock className="h-6 w-6" />
          </div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Portfolio CMS
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Admin Sign In</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Enter your admin password to edit and publish site content.
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">Password</label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="rounded-lg"
              required
              autoFocus
            />
          </div>
          <Button type="submit" size="lg" disabled={loading} className="w-full rounded-full">
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>
      </div>
      <Toaster position="top-right" richColors />
    </div>
  );
}
