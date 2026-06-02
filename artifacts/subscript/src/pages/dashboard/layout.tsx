import { useState } from "react";
import { useLocation } from "wouter";
import { useUser, UserButton } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const NAV = [
  { href: "/dashboard", label: "Overview", icon: "◈" },
  { href: "/dashboard/subscribers", label: "Subscribers", icon: "◉" },
  { href: "/dashboard/analytics", label: "Analytics", icon: "◬" },
  { href: "/dashboard/settings", label: "Settings", icon: "◫" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { user } = useUser();
  const [mobileOpen, setMobileOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/dashboard") return location === "/dashboard";
    return location.startsWith(href);
  }

  const Sidebar = () => (
    <aside className="flex flex-col h-full bg-card border-r border-border w-64">
      <div className="h-16 flex items-center px-5 border-b border-border shrink-0">
        <button onClick={() => setLocation("/dashboard")} className="flex items-center gap-2.5">
          <img src={`${BASE}/logo.svg`} alt="Subscript" className="w-7 h-7" />
          <span className="font-mono text-base font-bold tracking-widest text-primary uppercase">Subscript</span>
        </button>
      </div>
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {NAV.map((item) => (
          <button
            key={item.href}
            onClick={() => { setLocation(item.href); setMobileOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm font-mono transition-colors ${
              isActive(item.href)
                ? "bg-primary/10 text-primary border border-primary/20"
                : "text-muted-foreground hover:text-foreground hover:bg-accent"
            }`}
          >
            <span className={`text-base ${isActive(item.href) ? "text-primary" : ""}`}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-border shrink-0">
        <div className="flex items-center gap-3">
          <UserButton afterSignOutUrl={`${BASE}/`} appearance={{ elements: { avatarBox: "w-8 h-8" } }} />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-mono text-foreground truncate">{user?.primaryEmailAddress?.emailAddress ?? "Loading..."}</p>
            <p className="text-xs text-muted-foreground truncate font-mono">{user?.fullName ?? ""}</p>
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="h-screen flex overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <div className="hidden md:flex md:shrink-0">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative w-64 z-10">
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile topbar */}
        <div className="md:hidden flex items-center gap-3 h-14 px-4 border-b border-border bg-card shrink-0">
          <button onClick={() => setMobileOpen(true)} className="text-muted-foreground hover:text-foreground font-mono text-lg">☰</button>
          <span className="font-mono text-sm font-bold tracking-widest text-primary uppercase">Subscript</span>
        </div>
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
