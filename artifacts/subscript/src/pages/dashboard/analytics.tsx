import { useEffect, useState } from "react";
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

const COLORS = ["text-primary", "text-purple-400", "text-pink-400", "text-orange-400", "text-green-400"];

export default function AnalyticsPage() {
  const { toast } = useToast();
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${BASE}/api/analytics`)
      .then((r) => r.json())
      .then((d) => setData(d as Analytics))
      .catch(() => toast({ title: "Failed to load analytics", variant: "destructive" }))
      .finally(() => setLoading(false));
  }, []);

  const metrics = data
    ? [
        { label: "Total Subscribers", value: data.totalSubscribers, note: "all time" },
        { label: "Active", value: data.activeSubscribers, note: "renewing > 7 days" },
        { label: "Expiring Soon", value: data.expiringSubscribers, note: "within 7 days" },
        { label: "Expired", value: data.expiredSubscribers, note: "past renewal date" },
        { label: "New (30 days)", value: data.recentSignups, note: "last 30 days" },
      ]
    : [];

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold font-mono tracking-wide">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-1 font-mono">Subscriber insights for your business</p>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="bg-card border border-border rounded p-5 animate-pulse">
                <div className="h-8 bg-muted rounded mb-2 w-16" />
                <div className="h-3 bg-muted rounded w-24" />
              </div>
            ))
          : metrics.map((m) => (
              <div key={m.label} className="bg-card border border-border rounded p-5">
                <div className="text-3xl font-bold font-mono text-primary">{m.value}</div>
                <div className="text-xs font-mono tracking-wider uppercase text-muted-foreground mt-1">{m.label}</div>
                <div className="text-xs text-muted-foreground/60 font-mono mt-0.5">{m.note}</div>
              </div>
            ))}
      </div>

      {/* Status distribution */}
      {data && data.totalSubscribers > 0 && (
        <div className="bg-card border border-border rounded p-6">
          <div className="text-xs font-mono tracking-widest uppercase text-muted-foreground mb-5">Status Distribution</div>
          <div className="space-y-3">
            {[
              { label: "Active", value: data.activeSubscribers, color: "bg-primary" },
              { label: "Expiring", value: data.expiringSubscribers, color: "bg-yellow-400" },
              { label: "Expired", value: data.expiredSubscribers, color: "bg-destructive" },
            ].map((s) => {
              const pct = data.totalSubscribers > 0 ? Math.round((s.value / data.totalSubscribers) * 100) : 0;
              return (
                <div key={s.label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-mono text-muted-foreground">{s.label}</span>
                    <span className="text-xs font-mono text-foreground">{s.value} ({pct}%)</span>
                  </div>
                  <div className="h-2 bg-border rounded-full overflow-hidden">
                    <div
                      className={`h-full ${s.color} rounded-full transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Plan breakdown */}
      {data && data.planBreakdown.length > 0 && (
        <div className="bg-card border border-border rounded p-6">
          <div className="text-xs font-mono tracking-widest uppercase text-muted-foreground mb-5">Plan Breakdown</div>
          <div className="space-y-3">
            {data.planBreakdown
              .sort((a, b) => b.count - a.count)
              .map((p, i) => {
                const pct = data.totalSubscribers > 0 ? Math.round((p.count / data.totalSubscribers) * 100) : 0;
                return (
                  <div key={p.plan} className="flex items-center gap-4">
                    <span className={`text-xs font-mono capitalize w-24 ${COLORS[i % COLORS.length]}`}>{p.plan}</span>
                    <div className="flex-1 h-2 bg-border rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${i === 0 ? "bg-primary" : i === 1 ? "bg-purple-400" : i === 2 ? "bg-pink-400" : "bg-orange-400"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono text-muted-foreground w-16 text-right">{p.count} ({pct}%)</span>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {data && data.totalSubscribers === 0 && !loading && (
        <div className="bg-card border border-border rounded p-12 text-center">
          <div className="text-4xl font-mono text-muted-foreground mb-3">◬</div>
          <p className="text-muted-foreground font-mono text-sm">No analytics data yet.</p>
          <p className="text-muted-foreground/60 font-mono text-xs mt-1">Add subscribers to see insights.</p>
        </div>
      )}
    </div>
  );
}
