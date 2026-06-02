import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function today() {
  return new Date().toISOString().split("T")[0]!;
}

function thirtyDaysFromNow() {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toISOString().split("T")[0]!;
}

export default function NewSubscriberPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    contactEmail: "",
    contactPhone: "",
    plan: "basic",
    startDate: today(),
    renewalDate: thirtyDaysFromNow(),
    notes: "",
  });

  function update(field: string) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.contactEmail) {
      toast({ title: "Name and email are required", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/subscribers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const d = await res.json() as { error?: string };
        throw new Error(d.error ?? "Failed to create");
      }
      toast({ title: "Subscriber added" });
      setLocation("/dashboard/subscribers");
    } catch (err) {
      toast({ title: String(err instanceof Error ? err.message : "Error"), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-8">
        <button onClick={() => setLocation("/dashboard/subscribers")} className="text-xs font-mono text-muted-foreground hover:text-foreground transition-colors mb-4 block">
          ← Back to subscribers
        </button>
        <h1 className="text-2xl font-bold font-mono tracking-wide">Add Subscriber</h1>
        <p className="text-sm text-muted-foreground mt-1 font-mono">Manually add a new subscriber to your list</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-card border border-border rounded p-6 space-y-5">
        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <Label className="text-xs tracking-wider uppercase text-muted-foreground">Full Name *</Label>
            <Input required className="mt-1 bg-background font-mono" value={form.name} onChange={update("name")} placeholder="Jane Smith" />
          </div>
          <div>
            <Label className="text-xs tracking-wider uppercase text-muted-foreground">Email *</Label>
            <Input required type="email" className="mt-1 bg-background font-mono" value={form.contactEmail} onChange={update("contactEmail")} placeholder="jane@example.com" />
          </div>
          <div>
            <Label className="text-xs tracking-wider uppercase text-muted-foreground">Phone</Label>
            <Input className="mt-1 bg-background font-mono" value={form.contactPhone} onChange={update("contactPhone")} placeholder="+1 555 000 0000" />
          </div>
          <div>
            <Label className="text-xs tracking-wider uppercase text-muted-foreground">Plan</Label>
            <Select value={form.plan} onValueChange={(v) => setForm((f) => ({ ...f, plan: v }))}>
              <SelectTrigger className="mt-1 bg-background font-mono">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="basic">Basic</SelectItem>
                <SelectItem value="standard">Standard</SelectItem>
                <SelectItem value="premium">Premium</SelectItem>
                <SelectItem value="enterprise">Enterprise</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs tracking-wider uppercase text-muted-foreground">Start Date</Label>
            <Input type="date" className="mt-1 bg-background font-mono" value={form.startDate} onChange={update("startDate")} />
          </div>
          <div>
            <Label className="text-xs tracking-wider uppercase text-muted-foreground">Renewal Date</Label>
            <Input type="date" className="mt-1 bg-background font-mono" value={form.renewalDate} onChange={update("renewalDate")} />
          </div>
        </div>
        <div>
          <Label className="text-xs tracking-wider uppercase text-muted-foreground">Notes</Label>
          <Textarea className="mt-1 bg-background font-mono resize-none" rows={3} value={form.notes} onChange={update("notes")} placeholder="Optional notes..." />
        </div>
        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={loading} className="font-mono tracking-widest uppercase">
            {loading ? "Adding..." : "Add Subscriber →"}
          </Button>
          <Button type="button" variant="ghost" onClick={() => setLocation("/dashboard/subscribers")} className="font-mono text-muted-foreground">
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
