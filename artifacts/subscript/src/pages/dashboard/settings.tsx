import { useEffect, useState } from "react";
import { useUser } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

type Reseller = {
  id: number;
  businessName: string;
  email: string;
  signupToken: string;
  apiKey: string;
  subscriptionStatus: string | null;
  subscriptionPlan: string | null;
};

export default function SettingsPage() {
  const { user } = useUser();
  const { toast } = useToast();
  const [reseller, setReseller] = useState<Reseller | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [form, setForm] = useState({ businessName: "", email: "" });

  useEffect(() => {
    fetch(`${BASE}/api/resellers/me`)
      .then((r) => r.json())
      .then((d: Reseller) => {
        setReseller(d);
        setForm({ businessName: d.businessName, email: d.email });
      })
      .catch(() => toast({ title: "Failed to load settings", variant: "destructive" }))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${BASE}/api/resellers/me`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const d = await res.json() as Reseller;
      setReseller(d);
      toast({ title: "Settings saved" });
    } catch {
      toast({ title: "Save failed", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  async function regenerateApiKey() {
    if (!confirm("Regenerate API key? Your existing key will stop working.")) return;
    try {
      const res = await fetch(`${BASE}/api/resellers/me/api-key`, { method: "POST" });
      const d = await res.json() as { apiKey: string };
      setReseller((r) => r ? { ...r, apiKey: d.apiKey } : r);
      toast({ title: "API key regenerated" });
    } catch {
      toast({ title: "Failed to regenerate key", variant: "destructive" });
    }
  }

  async function handleCheckout(plan: "monthly" | "annual") {
    setCheckoutLoading(true);
    try {
      const res = await fetch(`${BASE}/api/billing/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const d = await res.json() as { url?: string; error?: string };
      if (d.url) window.location.href = d.url;
      else toast({ title: d.error ?? "Error starting checkout", variant: "destructive" });
    } catch {
      toast({ title: "Checkout failed", variant: "destructive" });
    } finally {
      setCheckoutLoading(false);
    }
  }

  async function handleBillingPortal() {
    setCheckoutLoading(true);
    try {
      const res = await fetch(`${BASE}/api/billing/portal`, { method: "POST" });
      const d = await res.json() as { url?: string; error?: string };
      if (d.url) window.location.href = d.url;
      else toast({ title: d.error ?? "Error", variant: "destructive" });
    } catch {
      toast({ title: "Error", variant: "destructive" });
    } finally {
      setCheckoutLoading(false);
    }
  }

  async function copySignupLink() {
    const link = `${window.location.origin}${BASE}/r/${reseller?.signupToken}`;
    await navigator.clipboard.writeText(link);
    toast({ title: "Signup link copied!" });
  }

  if (loading) {
    return <div className="p-6 text-muted-foreground font-mono animate-pulse">Loading...</div>;
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold font-mono tracking-wide">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1 font-mono">Manage your account and subscription</p>
      </div>

      {/* Business Info */}
      <section>
        <div className="text-xs font-mono tracking-widest uppercase text-muted-foreground mb-4">Business Info</div>
        <form onSubmit={handleSave} className="bg-card border border-border rounded p-6 space-y-5">
          <div>
            <Label className="text-xs tracking-wider uppercase text-muted-foreground">Business Name</Label>
            <Input
              className="mt-1 bg-background font-mono"
              value={form.businessName}
              onChange={(e) => setForm((f) => ({ ...f, businessName: e.target.value }))}
            />
          </div>
          <div>
            <Label className="text-xs tracking-wider uppercase text-muted-foreground">Contact Email</Label>
            <Input
              type="email"
              className="mt-1 bg-background font-mono"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </div>
          <Button type="submit" disabled={saving} className="font-mono tracking-widest uppercase text-xs">
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </section>

      {/* Signup Link */}
      <section>
        <div className="text-xs font-mono tracking-widest uppercase text-muted-foreground mb-4">Signup Link</div>
        <div className="bg-card border border-border rounded p-6 space-y-4">
          <div>
            <Label className="text-xs tracking-wider uppercase text-muted-foreground">Public Signup URL</Label>
            <div className="mt-1 font-mono text-sm text-primary bg-background px-3 py-2 rounded border border-border break-all">
              {`${window.location.origin}${BASE}/r/${reseller?.signupToken}`}
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={copySignupLink} className="font-mono text-xs tracking-wider border-border">
            Copy Link
          </Button>
          <p className="text-xs text-muted-foreground">Share this link with customers. They can sign up without needing an account.</p>
        </div>
      </section>

      {/* API Key */}
      <section>
        <div className="text-xs font-mono tracking-widest uppercase text-muted-foreground mb-4">API Access</div>
        <div className="bg-card border border-border rounded p-6 space-y-4">
          <div>
            <Label className="text-xs tracking-wider uppercase text-muted-foreground">API Key</Label>
            <div className="mt-1 flex items-center gap-2">
              <code className="flex-1 font-mono text-sm text-primary bg-background px-3 py-2 rounded border border-border overflow-hidden">
                {showApiKey ? reseller?.apiKey : "sk_" + "•".repeat(32)}
              </code>
              <button
                onClick={() => setShowApiKey((v) => !v)}
                className="text-xs text-muted-foreground hover:text-foreground font-mono shrink-0"
              >
                {showApiKey ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={regenerateApiKey} className="font-mono text-xs tracking-wider border-destructive/30 text-destructive hover:bg-destructive/5">
            Regenerate Key
          </Button>
          <p className="text-xs text-muted-foreground">Use this key to authenticate API requests. Keep it secret.</p>
        </div>
      </section>

      {/* Subscription */}
      <section>
        <div className="text-xs font-mono tracking-widest uppercase text-muted-foreground mb-4">Subscription</div>
        <div className="bg-card border border-border rounded p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div>
              <div className="text-xs uppercase tracking-wider font-mono text-muted-foreground">Current Plan</div>
              <div className="font-mono font-bold text-foreground mt-0.5 capitalize">
                {reseller?.subscriptionStatus === "active"
                  ? `${reseller.subscriptionPlan ?? "active"} plan`
                  : "No active subscription"}
              </div>
            </div>
          </div>
          {reseller?.subscriptionStatus === "active" ? (
            <Button
              variant="outline"
              size="sm"
              onClick={handleBillingPortal}
              disabled={checkoutLoading}
              className="font-mono text-xs tracking-wider border-border"
            >
              Manage Billing →
            </Button>
          ) : (
            <div className="flex gap-3 flex-wrap">
              <Button
                size="sm"
                onClick={() => handleCheckout("monthly")}
                disabled={checkoutLoading}
                className="font-mono text-xs tracking-widest uppercase"
              >
                Monthly — $29/mo
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCheckout("annual")}
                disabled={checkoutLoading}
                className="font-mono text-xs tracking-widest uppercase border-primary/30 text-primary hover:bg-primary/5"
              >
                Annual — $249/yr ✦
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
