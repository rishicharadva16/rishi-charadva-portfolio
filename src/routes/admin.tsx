import {
  createFileRoute,
  Link,
  Outlet,
  redirect,
  useLocation,
  useNavigate,
} from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Award,
  Briefcase,
  Code2,
  ExternalLink,
  FolderOpen,
  GraduationCap,
  Home,
  Image,
  Layers,
  LogOut,
  Mail,
  Menu,
  Palette,
  RefreshCw,
  Settings,
  User,
  X,
  Zap,
} from "lucide-react";
import { Toaster } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { checkSessionFn, logoutFn } from "@/functions/auth";
import { AdminProvider, useAdmin } from "@/components/admin/AdminContext";
import { PublishDialog } from "@/components/admin/PublishDialog";
import { UndoBanner } from "@/components/admin/UndoBanner";
import type { ContentKey } from "@/content/schema";

const ADMIN_TAB_KEY = "admin_tab_unlocked";

export const Route = createFileRoute("/admin")({
  beforeLoad: async ({ location }) => {
    const isLogin = location.pathname.startsWith("/admin/login");
    if (typeof window !== "undefined" && !isLogin) {
      if (sessionStorage.getItem(ADMIN_TAB_KEY) !== "1") {
        await logoutFn();
        throw redirect({ to: "/admin/login" });
      }
    }
    const { authenticated } = await checkSessionFn();
    if (!isLogin && !authenticated) {
      throw redirect({ to: "/admin/login" });
    }
    if (
      isLogin &&
      authenticated &&
      typeof window !== "undefined" &&
      sessionStorage.getItem(ADMIN_TAB_KEY) === "1"
    ) {
      throw redirect({ to: "/admin" });
    }
  },
  head: () => ({
    meta: [
      { name: "robots", content: "noindex, nofollow" },
      { title: "Admin Panel — Rishi Charadva" },
    ],
  }),
  component: AdminRouteShell,
});

const navItems = [
  { to: "/admin", icon: Home, label: "Dashboard", exact: true },
  { to: "/admin/site", icon: Settings, label: "Site & SEO", key: "site" },
  { to: "/admin/hero", icon: Zap, label: "Hero", key: "hero" },
  { to: "/admin/about", icon: User, label: "About", key: "about" },
  { to: "/admin/skills", icon: Code2, label: "Skills", key: "skills" },
  { to: "/admin/projects", icon: FolderOpen, label: "Projects", key: "projects" },
  { to: "/admin/education", icon: GraduationCap, label: "Education", key: "education" },
  { to: "/admin/experience", icon: Briefcase, label: "Experience", key: "experience" },
  { to: "/admin/certificates", icon: Award, label: "Certificates", key: "certificates" },
  { to: "/admin/contact", icon: Mail, label: "Contact", key: "contact" },
  { to: "/admin/sections", icon: Layers, label: "Sections", key: "sections" },
  { to: "/admin/media", icon: Image, label: "Media & Files" },
  { to: "/admin/theme", icon: Palette, label: "Theme", key: "theme" },
] as const;

function AdminRouteShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const isLogin = location.pathname.startsWith("/admin/login");
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    if (isLogin) return;
    if (typeof window !== "undefined" && sessionStorage.getItem(ADMIN_TAB_KEY) === "1") {
      setUnlocked(true);
      return;
    }
    setUnlocked(false);
    void logoutFn().finally(() => {
      void navigate({ to: "/admin/login", replace: true });
    });
  }, [isLogin, navigate]);

  if (isLogin) {
    return <Outlet />;
  }

  if (!unlocked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary/60 font-sans text-sm text-muted-foreground">
        Redirecting to login...
      </div>
    );
  }

  return (
    <AdminProvider>
      <AdminShell />
    </AdminProvider>
  );
}

function AdminShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const {
    dirty,
    loaded,
    loadError,
    loadContent,
    discardChanges,
    hasPendingChanges,
    pendingUploads,
    pendingDeletes,
    publishing,
  } = useAdmin();

  const pendingCount = dirty.size + pendingUploads.length + pendingDeletes.length;

  const handleLogout = async () => {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem(ADMIN_TAB_KEY);
    }
    await logoutFn();
    await navigate({ to: "/admin/login" });
  };

  return (
    <div className="flex min-h-screen bg-secondary/60 font-sans text-foreground antialiased">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-border bg-secondary transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-border bg-background px-6">
          <Link to="/admin" className="text-lg font-bold tracking-tight text-primary">
            Rishi Admin<span className="text-accent">.</span>
          </Link>
          <button
            type="button"
            className="rounded-md p-1 text-muted-foreground lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const isActive =
                "exact" in item && item.exact
                  ? location.pathname === item.to || location.pathname === `${item.to}/`
                  : location.pathname.startsWith(item.to);
              const isDirty = "key" in item && item.key ? dirty.has(item.key) : false;

              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-background text-accent shadow-sm"
                        : "text-muted-foreground hover:bg-background/70 hover:text-foreground",
                    )}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span className="flex-1 truncate">{item.label}</span>
                    {isDirty && <span className="h-2 w-2 rounded-full bg-accent" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-border bg-background/60 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-foreground/20 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6">
          <button
            type="button"
            className="rounded-md p-2 text-foreground lg:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex flex-1 items-center gap-2">
            {hasPendingChanges ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                {pendingCount} unsaved {pendingCount === 1 ? "change" : "changes"}
              </span>
            ) : (
              <span className="hidden text-xs text-muted-foreground sm:inline">
                All changes published
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {hasPendingChanges && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={discardChanges}
              >
                Discard
              </Button>
            )}

            <Button asChild variant="outline" size="sm" className="rounded-full">
              <a href="/?preview=draft" target="_blank" rel="noreferrer">
                <span className="hidden sm:inline">Preview site</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Button>

            <Button
              type="button"
              size="sm"
              className="rounded-full"
              disabled={!hasPendingChanges || publishing}
              onClick={() => setPublishOpen(true)}
            >
              {publishing ? "Publishing..." : "Publish changes"}
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
          <UndoBanner />

          {loadError ? (
            <div className="rounded-2xl border border-border bg-background p-8 text-center shadow-sm">
              <p className="text-sm font-medium text-destructive">{loadError}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4 rounded-full"
                onClick={() => void loadContent(false)}
              >
                <RefreshCw className="h-4 w-4" />
                Retry loading
              </Button>
            </div>
          ) : loaded ? (
            <Outlet />
          ) : (
            <div className="flex h-64 items-center justify-center rounded-2xl border border-border bg-background shadow-sm">
              <p className="text-sm text-muted-foreground">Loading latest content...</p>
            </div>
          )}
        </main>
      </div>

      <PublishDialog open={publishOpen} onClose={() => setPublishOpen(false)} />
      <Toaster position="top-right" richColors />
    </div>
  );
}
