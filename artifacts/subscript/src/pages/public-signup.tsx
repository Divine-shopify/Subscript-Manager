import { useEffect, useState } from "react";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function PublicSignupPage() {
  const [match, params] = useRoute("/r/:token");
  const token = params?.token ?? "";
  const { toast } = useToast();

  const [businessName, setBusinessName] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", plan: "basic" });

  useEffect(() => {
    if (!token) return;
    fetch(`${BASE}/api/public/signup/${token}`)
      .then((r) => r.json())
      .then((d: { businessName?: string; error?: string }) => {
        if (d.error) setError(d.error);
        else setBusinessName(d.businessName ?? "");
      })
      .catch(() => setError("Failed to load signup page"))
      .finally(() => setLoading(false));
  }, [token]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.email) {
      toast({ title: "Name and email are required", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/public/signup/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json() as { message?: string; error?: string };
      if (res.ok) {
        setSubmitted(true);
      } else {
        toast({ title: data.error ?? "Error submitting form", variant: "destructive" });
      }
    } catch {
      toast({ title: "Network error", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  if (loading && !businessName) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="font-mono text-muted-foreground animate-pulse">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="text-center">
          <div className="text-2xl font-mono text-destructive mb-3">◈</div>
          <h1 className="text-xl font-bold font-mono mb-2">Invalid signup link</h1>
          <p className="text-muted-foreground text-sm">This link may have expired or is invalid.</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <div className="text-5xl font-mono text-primary mb-6">◈</div>
          <h1 className="text-2xl font-bold font-mono tracking-wide mb-3">You're signed up!</h1>
          <p className="text-muted-foreground">
            Welcome to <strong className="text-foreground">{businessName}</strong>. You've been added as a subscriber.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-md relative z-10">
        <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full scale-150 pointer-events-none" />
        <div className="relative bg-card border border-border rounded-lg p-8">
          <div className="text-center mb-8">
            <div className="text-2xl font-mono text-primary mb-3">◈</div>
            <h1 className="text-2xl font-bold font-mono tracking-wide">{businessName}</h1>
            <p className="text-muted-foreground text-sm mt-2">Sign up as a subscriber</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label className="text-xs tracking-wider uppercase text-muted-foreground">Full Name *</Label>
              <Input
                required
                className="mt-1 bg-background"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Jane Smith"
              />
            </div>
            <div>
              <Label className="text-xs tracking-wider uppercase text-muted-foreground">Email *</Label>
              <Input
                required
                type="email"
                className="mt-1 bg-background"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="jane@example.com"
              />
            </div>
            <div>
              <Label className="text-xs tracking-wider uppercase text-muted-foreground">Phone (optional)</Label>
              <Input
                type="tel"
                className="mt-1 bg-background"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="+1 555 000 0000"
              />
            </div>
            <div>
              <Label className="text-xs tracking-wider uppercase text-muted-foreground">Plan</Label>
              <Select value={form.plan} onValueChange={(v) => setForm((f) => ({ ...f, plan: v }))}>
                <SelectTrigger className="mt-1 bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="basic">Basic</SelectItem>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="premium">Premium</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" disabled={loading} className="w-full font-mono tracking-widest uppercase mt-2">
              {loading ? "Submitting..." : "Sign Up →"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
