import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const PLANS = [
  {
    name: "Monthly",
    price: "$29",
    period: "/mo",
    description: "Perfect for getting started",
    features: ["Unlimited subscribers", "Public signup page", "CSV export", "Analytics dashboard", "Email support"],
    highlight: false,
    plan: "monthly",
  },
  {
    name: "Annual",
    price: "$249",
    period: "/yr",
    description: "Best value — save $99",
    features: ["Everything in Monthly", "Priority support", "API access", "Webhook integrations", "Custom branding"],
    highlight: true,
    plan: "annual",
  },
];

const STATS = [
  { value: "500+", label: "Resellers" },
  { value: "50k+", label: "Managed subscribers" },
  { value: "99.9%", label: "Uptime" },
  { value: "< 2 min", label: "Setup time" },
];

const FEATURES = [
  {
    icon: "◈",
    title: "Multi-tenant isolation",
    desc: "Each reseller's data is completely isolated. Your subscribers can never see each other.",
  },
  {
    icon: "◉",
    title: "Public signup links",
    desc: "Share a unique link with your customers. They sign up themselves — no friction.",
  },
  {
    icon: "◫",
    title: "Renewal tracking",
    desc: "Know exactly who's active, expiring soon, or expired. Never miss a renewal.",
  },
  {
    icon: "◬",
    title: "Analytics dashboard",
    desc: "Understand your subscriber base at a glance. Plan breakdown, growth metrics.",
  },
  {
    icon: "◭",
    title: "CSV export",
    desc: "Export your full subscriber list anytime. Your data, always portable.",
  },
  {
    icon: "◮",
    title: "API access",
    desc: "Integrate with your existing tools. RESTful API with key-based authentication.",
  },
];

function DonationModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [amount, setAmount] = useState("10");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  async function handleDonate(e: React.FormEvent) {
    e.preventDefault();
    const cents = Math.round(parseFloat(amount) * 100);
    if (!cents || cents < 100) {
      toast({ title: "Minimum $1", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/billing/donations/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: cents }),
      });
      const data = await res.json() as { url?: string; error?: string };
      if (data.url) window.location.href = data.url;
      else toast({ title: data.error ?? "Error", variant: "destructive" });
    } catch {
      toast({ title: "Network error", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm bg-card border-border">
        <DialogHeader>
          <DialogTitle className="font-mono tracking-widest uppercase text-primary">Support Subscript</DialogTitle>
        </DialogHeader>
        <p className="text-muted-foreground text-sm">
          Subscript is built by a small team. A donation helps keep the servers running and new features coming.
        </p>
        <form onSubmit={handleDonate} className="space-y-4 mt-2">
          <div>
            <Label className="text-xs tracking-wider uppercase text-muted-foreground">Amount (USD)</Label>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-muted-foreground">$</span>
              <Input
                type="number"
                min="1"
                step="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="bg-background"
              />
            </div>
          </div>
          <div className="flex gap-2">
            {["5", "10", "25", "50"].map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAmount(a)}
                className={`text-xs px-3 py-1.5 rounded border font-mono transition-colors ${amount === a ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/30"}`}
              >
                ${a}
              </button>
            ))}
          </div>
          <Button type="submit" disabled={loading} className="w-full font-mono tracking-widest uppercase">
            {loading ? "Redirecting..." : "Donate with Stripe"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function LandingPage() {
  const [, setLocation] = useLocation();
  const [donateOpen, setDonateOpen] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const { toast } = useToast();

  async function handlePlanClick(plan: string) {
    setLocation("/sign-up");
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2.5">
            <img src={`${BASE}/logo.svg`} alt="Subscript" className="w-8 h-8" />
            <span className="font-mono text-lg font-bold tracking-widest text-primary uppercase">Subscript</span>
          </a>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Features</a>
            <a href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Pricing</a>
            <button onClick={() => setDonateOpen(true)} className="text-sm text-muted-foreground hover:text-foreground transition-colors">Donate</button>
          </nav>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => setLocation("/sign-in")} className="font-mono text-xs tracking-wider">
              Sign In
            </Button>
            <Button size="sm" onClick={() => setLocation("/sign-up")} className="font-mono text-xs tracking-widest uppercase">
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-40 pb-28 px-6 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[200px] bg-primary/8 blur-[60px] rounded-full pointer-events-none" />
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <Badge variant="outline" className="mb-6 font-mono text-xs tracking-widest border-primary/30 text-primary uppercase px-4 py-1">
            ◈ Subscription management for resellers
          </Badge>
          <h1 className="text-5xl md:text-7xl font-bold font-mono tracking-tight mb-6 leading-none">
            Manage your<br />
            <span className="text-primary relative">
              subscribers
              <span className="absolute -bottom-1 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
            </span>
            {" "}at scale.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            The all-in-one platform for reseller businesses. Track renewals, share signup links, and understand your subscriber base — all in one place.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Button size="lg" onClick={() => setLocation("/sign-up")} className="font-mono tracking-widest uppercase text-sm px-8">
              Start Free Trial →
            </Button>
            <Button variant="outline" size="lg" onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })} className="font-mono tracking-widest uppercase text-sm px-8 border-border">
              See Features
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-6 font-mono">No credit card required · 14-day free trial</p>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-6 border-y border-border/50">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-3xl md:text-4xl font-bold font-mono text-primary mb-1">{s.value}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-mono">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-28 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 font-mono text-xs tracking-widest border-border text-muted-foreground uppercase px-4 py-1">
              Features
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold font-mono tracking-tight">Everything you need.</h2>
            <p className="text-muted-foreground mt-4 max-w-xl mx-auto">Built specifically for reseller businesses that need to manage large subscriber bases efficiently.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => (
              <div key={f.title} className="group rounded border border-border bg-card p-6 hover:border-primary/30 transition-colors">
                <div className="text-2xl text-primary mb-4 font-mono">{f.icon}</div>
                <h3 className="font-bold font-mono tracking-wide mb-2 text-foreground">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-28 px-6 border-t border-border/50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 font-mono text-xs tracking-widest border-border text-muted-foreground uppercase px-4 py-1">
              Pricing
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold font-mono tracking-tight">Simple, transparent.</h2>
            <p className="text-muted-foreground mt-4">One plan, two billing cycles. No hidden fees.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {PLANS.map((p) => (
              <div key={p.name} className={`rounded border p-8 relative ${p.highlight ? "border-primary/50 bg-primary/5" : "border-border bg-card"}`}>
                {p.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="font-mono text-xs tracking-widest uppercase bg-primary text-primary-foreground px-4">Best Value</Badge>
                  </div>
                )}
                <div className="mb-6">
                  <div className="font-mono text-xs tracking-widest uppercase text-muted-foreground mb-1">{p.name}</div>
                  <div className="flex items-end gap-1">
                    <span className="text-5xl font-bold font-mono text-foreground">{p.price}</span>
                    <span className="text-muted-foreground mb-2 font-mono">{p.period}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{p.description}</p>
                </div>
                <ul className="space-y-3 mb-8">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm">
                      <span className="text-primary font-mono">✓</span>
                      <span className="text-foreground/80">{f}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  onClick={() => handlePlanClick(p.plan)}
                  variant={p.highlight ? "default" : "outline"}
                  className={`w-full font-mono tracking-widest uppercase text-sm ${!p.highlight ? "border-border" : ""}`}
                >
                  Get Started →
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Donations */}
      <section className="py-20 px-6 border-t border-border/50">
        <div className="max-w-2xl mx-auto text-center">
          <div className="text-4xl mb-4 font-mono text-primary">◈</div>
          <h2 className="text-3xl font-bold font-mono tracking-tight mb-3">Support the project</h2>
          <p className="text-muted-foreground mb-8">
            Subscript is built by a small team. If it's helped your business, consider a one-time donation to keep development going.
          </p>
          <Button variant="outline" size="lg" onClick={() => setDonateOpen(true)} className="font-mono tracking-widest uppercase border-primary/30 text-primary hover:bg-primary/5">
            Make a Donation ◈
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-border/50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img src={`${BASE}/logo.svg`} alt="Subscript" className="w-6 h-6" />
            <span className="font-mono text-sm font-bold tracking-widest text-primary uppercase">Subscript</span>
          </div>
          <p className="text-xs text-muted-foreground font-mono">© {new Date().getFullYear()} Subscript. Built for resellers.</p>
          <div className="flex gap-6">
            <button onClick={() => setLocation("/sign-in")} className="text-xs text-muted-foreground hover:text-foreground font-mono transition-colors">Sign In</button>
            <button onClick={() => setDonateOpen(true)} className="text-xs text-muted-foreground hover:text-foreground font-mono transition-colors">Donate</button>
          </div>
        </div>
      </footer>

      <DonationModal open={donateOpen} onClose={() => setDonateOpen(false)} />
    </div>
  );
}
