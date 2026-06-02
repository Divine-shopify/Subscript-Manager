import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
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
};

export default function EditSubscriberPage({ id }: { id: number }) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    contactEmail: "",
    contactPhone: "",
    plan: "basic",
    startDate: "",
    renewalDate: "",
    notes: "",
  });

  useEffect(() => {
    fetch(`${BASE}/api/subscribers/${id}`)
      .then((r) => r.json())
      .then((d: Subscriber) => {
        setForm({
          name: d.name,
          contactEmail: d.contactEmail,
          contactPhone: d.contactPhone ?? "",
          plan: d.plan,
          startDate: d.startDate,
          renewalDate: d.renewalDate,
          notes: d.notes ?? "",
        });
      })
      .catch(() => toast({ title: "Subscriber not found", variant: "destructive" }))
      .finally(() => setLoading(false));
  }, [id]);

  function update(field: string) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${BASE}/api/subscribers/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const d = await res.json() as { error?: string };
        throw new Error(d.error ?? "Failed to update");
      }
      toast({ title: "Subscriber updated" });
      setLocation("/dashboard/subscribers");
    } catch (err) {
      toast({ title: String(err instanceof Error ? err.message : "Error"), variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="p-6 text-muted-foreground font-mono animate-pulse">Loading...</div>
    );
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-8">
        <button onClick={() => setLocation("/dashboard/subscribers")} className="text-xs font-mono text-muted-foreground hover:text-foreground transition-colors mb-4 block">
          ← Back to subscribers
        </button>
        <h1 className="text-2xl font-bold font-mono tracking-wide">Edit Subscriber</h1>
        <p className="text-sm text-muted-foreground mt-1 font-mono">Update subscriber details</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-card border border-border rounded p-6 space-y-5">
        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <Label className="text-xs tracking-wider uppercase text-muted-foreground">Full Name *</Label>
            <Input required className="mt-1 bg-background font-mono" value={form.name} onChange={update("name")} />
          </div>
          <div>
            <Label className="text-xs tracking-wider uppercase text-muted-foreground">Email *</Label>
            <Input required type="email" className="mt-1 bg-background font-mono" value={form.contactEmail} onChange={update("contactEmail")} />
          </div>
          <div>
            <Label className="text-xs tracking-wider uppercase text-muted-foreground">Phone</Label>
            <Input className="mt-1 bg-background font-mono" value={form.contactPhone} onChange={update("contactPhone")} />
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
          <Textarea className="mt-1 bg-background font-mono resize-none" rows={3} value={form.notes} onChange={update("notes")} />
        </div>
        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={saving} className="font-mono tracking-widest uppercase">
            {saving ? "Saving..." : "Save Changes →"}
          </Button>
          <Button type="button" variant="ghost" onClick={() => setLocation("/dashboard/subscribers")} className="font-mono text-muted-foreground">
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
