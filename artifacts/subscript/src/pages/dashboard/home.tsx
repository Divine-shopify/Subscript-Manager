import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useUser } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

type Analytics = {
  totalSubscribers: number;
  activeSubscribers: number;
  expiringSubscribers: number;
  expiredSubscribers: number;
  recentSignups: number;
  planBreakdown: { plan: string; count: number }[];
};

type Reseller = {
  id: number;
  businessName: string;
  signupToken: string;
  subscriptionStatus: string | null;
  subscriptionPlan: string | null;
};

type InboxItem = {
  id: number;
  subscriberName: string;
  subscriberEmail: string;
  readAt: string | null;
  createdAt: string;
};

export default function DashboardHome() {
  const { user } = useUser();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [reseller, setReseller] = useState<Reseller | null>(null);
  const [inbox, setInbox] = useState<InboxItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const headers = { "Content-Type": "application/json" };
    Promise.all([
      fetch(`${BASE}/api/resellers/me`).then((r) => r.json()),
      fetch(`${BASE}/api/analytics`).then((r) => r.json()),
      fetch(`${BASE}/api/inbox`).then((r) => r.json()),
    ])
      .then(([r, a, i]) => {
        setReseller(r as Reseller);
        setAnalytics(a as Analytics);
        setInbox((i as InboxItem[]).filter((x) => !x.readAt).slice(0, 5));
      })
      .catch(() => toast({ title: "Failed to load dashboard", variant: "destructive" }))
      .finally(() => setLoading(false));
  }, []);

  const signupLink = reseller
    ? `${window.location.origin}${BASE}/r/${reseller.signupToken}`
    : "";

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(signupLink);
      toast({ title: "Link copied!" });
    } catch {
      toast({ title: "Could not copy", variant: "destructive" });
    }
  }

  async function markRead(id: number) {
    await fetch(`${BASE}/api/inbox/${id}/read`, { method: "POST" });
    setInbox((prev) => prev.filter((x) => x.id !== id));
  }

  const stats = [
    { label: "Total", value: analytics?.totalSubscribers ?? 0, color: "text-foreground" },
    { label: "Active", value: analytics?.activeSubscribers ?? 0, color: "text-primary" },
    { label: "Expiring", value: analytics?.expiringSubscribers ?? 0, color: "text-yellow-400" },
    { label: "Expired", value: analytics?.expiredSubscribers ?? 0, color: "text-destructive" },
  ];

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-wide">
            Welcome back{user?.firstName ? `, ${user.firstName}` : ""}
          </h1>
          <p className="text-sm text-muted-foreground mt-1 font-mono">
            {reseller?.businessName ?? "Loading..."}
          </p>
        </div>
        <Button onClick={() => setLocation("/dashboard/subscribers/new")} className="font-mono tracking-widest uppercase text-xs">
          + Add Subscriber
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-card border border-border rounded p-5">
            <div className={`text-3xl font-bold font-mono ${s.color}`}>
              {loading ? "—" : s.value}
            </div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider font-mono mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Signup link + Inbox row */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Signup link */}
        <div className="bg-card border border-border rounded p-6 space-y-4">
          <div>
            <div className="text-xs font-mono tracking-widest uppercase text-muted-foreground mb-1">Your Signup Link</div>
            <div className="text-sm font-mono truncate text-primary bg-background px-3 py-2 rounded border border-border">
              {signupLink || "Loading..."}
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" size="sm" onClick={copyLink} className="font-mono text-xs tracking-wider border-border">
              Copy Link
            </Button>
            <Button variant="ghost" size="sm" onClick={() => window.open(signupLink, "_blank")} className="font-mono text-xs text-muted-foreground">
              Open ↗
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">Share this link with customers to let them sign up directly.</p>
        </div>

        {/* Inbox */}
        <div className="bg-card border border-border rounded p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="text-xs font-mono tracking-widest uppercase text-muted-foreground">New Signups</div>
            {inbox.length > 0 && (
              <Badge variant="outline" className="font-mono text-xs border-primary/30 text-primary">{inbox.length}</Badge>
            )}
          </div>
          {loading ? (
            <div className="text-muted-foreground text-sm font-mono animate-pulse">Loading...</div>
          ) : inbox.length === 0 ? (
            <div className="text-muted-foreground text-sm font-mono">No new signups</div>
          ) : (
            <div className="space-y-2">
              {inbox.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 py-2 border-b border-border/50 last:border-0">
                  <div className="min-w-0">
                    <p className="text-sm font-mono truncate">{item.subscriberName}</p>
                    <p className="text-xs text-muted-foreground truncate">{item.subscriberEmail}</p>
                  </div>
                  <button onClick={() => markRead(item.id)} className="text-xs text-muted-foreground hover:text-primary font-mono shrink-0">
                    ✓
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Plan breakdown */}
      {analytics && analytics.planBreakdown.length > 0 && (
        <div className="bg-card border border-border rounded p-6">
          <div className="text-xs font-mono tracking-widest uppercase text-muted-foreground mb-4">Plan Breakdown</div>
          <div className="flex flex-wrap gap-3">
            {analytics.planBreakdown.map((p) => (
              <div key={p.plan} className="flex items-center gap-2 px-3 py-1.5 rounded border border-border bg-background">
                <span className="text-primary font-mono text-sm">◈</span>
                <span className="font-mono text-sm capitalize">{p.plan}</span>
                <span className="text-muted-foreground font-mono text-xs">{p.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Add subscriber", href: "/dashboard/subscribers/new" },
          { label: "View all", href: "/dashboard/subscribers" },
          { label: "Analytics", href: "/dashboard/analytics" },
          { label: "Settings", href: "/dashboard/settings" },
        ].map((a) => (
          <button
            key={a.href}
            onClick={() => setLocation(a.href)}
            className="text-xs font-mono tracking-wider uppercase p-3 rounded border border-border text-muted-foreground hover:text-foreground hover:border-foreground/20 transition-colors"
          >
            {a.label} →
          </button>
        ))}
      </div>
    </div>
  );
}
