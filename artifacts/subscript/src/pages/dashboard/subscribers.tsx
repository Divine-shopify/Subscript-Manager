import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

type Subscriber = {
  id: number;
  name: string;
  contactEmail: string;
  contactPhone: string | null;
  plan: string;
  startDate: string;
  renewalDate: string;
  status: string;
  notes: string | null;
  createdAt: string;
};

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    active: "border-primary/30 text-primary",
    expiring: "border-yellow-400/30 text-yellow-400",
    expired: "border-destructive/30 text-destructive",
  };
  return (
    <Badge variant="outline" className={`font-mono text-xs capitalize ${map[status] ?? "border-border text-muted-foreground"}`}>
      {status}
    </Badge>
  );
}

export default function SubscribersPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deleting, setDeleting] = useState<number | null>(null);

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (statusFilter !== "all") params.set("status", statusFilter);
      const res = await fetch(`${BASE}/api/subscribers?${params}`);
      setSubscribers((await res.json()) as Subscriber[]);
    } catch {
      toast({ title: "Failed to load subscribers", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [search, statusFilter]);

  async function handleDelete(id: number) {
    if (!confirm("Delete this subscriber?")) return;
    setDeleting(id);
    try {
      await fetch(`${BASE}/api/subscribers/${id}`, { method: "DELETE" });
      setSubscribers((prev) => prev.filter((s) => s.id !== id));
      toast({ title: "Subscriber deleted" });
    } catch {
      toast({ title: "Delete failed", variant: "destructive" });
    } finally {
      setDeleting(null);
    }
  }

  async function handleExport() {
    const a = document.createElement("a");
    a.href = `${BASE}/api/subscribers/export`;
    a.download = "subscribers.csv";
    a.click();
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-wide">Subscribers</h1>
          <p className="text-sm text-muted-foreground mt-1 font-mono">{subscribers.length} total</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm" onClick={handleExport} className="font-mono text-xs tracking-wider border-border">
            Export CSV
          </Button>
          <Button size="sm" onClick={() => setLocation("/dashboard/subscribers/new")} className="font-mono text-xs tracking-widest uppercase">
            + Add
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <Input
          placeholder="Search name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-64 bg-card font-mono text-sm"
        />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36 bg-card font-mono text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="expiring">Expiring</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-muted-foreground font-mono animate-pulse">Loading...</div>
        ) : subscribers.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-3xl font-mono text-muted-foreground mb-3">◉</div>
            <p className="text-muted-foreground font-mono text-sm">No subscribers yet</p>
            <Button
              size="sm"
              onClick={() => setLocation("/dashboard/subscribers/new")}
              className="mt-4 font-mono text-xs tracking-widest uppercase"
            >
              Add your first subscriber
            </Button>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-background/50">
                <th className="px-4 py-3 text-left text-xs font-mono tracking-widest uppercase text-muted-foreground">Name</th>
                <th className="px-4 py-3 text-left text-xs font-mono tracking-widest uppercase text-muted-foreground hidden md:table-cell">Email</th>
                <th className="px-4 py-3 text-left text-xs font-mono tracking-widest uppercase text-muted-foreground hidden sm:table-cell">Plan</th>
                <th className="px-4 py-3 text-left text-xs font-mono tracking-widest uppercase text-muted-foreground hidden md:table-cell">Renewal</th>
                <th className="px-4 py-3 text-left text-xs font-mono tracking-widest uppercase text-muted-foreground">Status</th>
                <th className="px-4 py-3 text-right text-xs font-mono tracking-widest uppercase text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {subscribers.map((s, i) => (
                <tr key={s.id} className={`border-b border-border/50 hover:bg-accent/30 transition-colors ${i % 2 === 0 ? "" : "bg-background/30"}`}>
                  <td className="px-4 py-3 font-mono font-medium">{s.name}</td>
                  <td className="px-4 py-3 text-muted-foreground font-mono hidden md:table-cell">{s.contactEmail}</td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className="text-xs font-mono capitalize px-2 py-1 rounded border border-border text-muted-foreground">{s.plan}</span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground font-mono text-xs hidden md:table-cell">{s.renewalDate}</td>
                  <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setLocation(`/dashboard/subscribers/${s.id}`)}
                        className="text-xs text-muted-foreground hover:text-primary font-mono transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(s.id)}
                        disabled={deleting === s.id}
                        className="text-xs text-muted-foreground hover:text-destructive font-mono transition-colors"
                      >
                        {deleting === s.id ? "..." : "Delete"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
