import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const C = {
  bg: "#0a0a14",
  cyan: "#22f0db",
  cyanDim: "rgba(34,240,219,0.12)",
  cyanGlow: "0 0 8px #22f0db, 0 0 20px rgba(34,240,219,0.4)",
  cyanGlowSm: "0 0 6px #22f0db, 0 0 12px rgba(34,240,219,0.35)",
  mag: "#b14bff",
  magGlow: "0 0 8px #b14bff, 0 0 20px rgba(177,75,255,0.45)",
  magGlowSm: "0 0 5px #b14bff, 0 0 12px rgba(177,75,255,0.35)",
  green: "#22ff66",
  greenGlow: "0 0 8px #22ff66, 0 0 20px rgba(34,255,102,0.45)",
  greenGlowSm: "0 0 5px #22ff66, 0 0 12px rgba(34,255,102,0.35)",
  greenBorder: "rgba(34,255,102,0.5)",
  pink: "#f0227a",
  gray: "#9aa3b2",
};

const GLOBAL_CSS = `
@keyframes gradient-flow {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
.modal-gradient-border { position: relative; }
.modal-gradient-border::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 2px;
  border-radius: 12px 12px 0 0;
  background: linear-gradient(90deg, #b14bff, #22f0db, #3b82f6, #22f0db, #b14bff);
  background-size: 300% 100%;
  animation: gradient-flow 3s linear infinite;
}
@keyframes green-flow {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
.donate-gradient-border { position: relative; }
.donate-gradient-border::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 2px;
  border-radius: 12px 12px 0 0;
  background: linear-gradient(90deg, #22ff66, #00ffcc, #22ff66, #00cc44, #22ff66);
  background-size: 300% 100%;
  animation: green-flow 3s linear infinite;
}
@keyframes mag-pulse {
  0%, 100% { box-shadow: 0 0 8px #b14bff, 0 0 18px rgba(177,75,255,0.45); }
  50% { box-shadow: 0 0 12px #b14bff, 0 0 28px rgba(177,75,255,0.6); }
}
.mag-btn-pulse { animation: mag-pulse 2s ease-in-out infinite; }

/* ── SUBSCRIPTIONS load color sweep (fires once on mount) ── */
@keyframes subs-load-color {
  0%   { color: #b14bff; text-shadow: 0 0 10px #b14bff, 0 0 30px rgba(177,75,255,0.55), 0 0 60px rgba(177,75,255,0.2); }
  30%  { color: #f0227a; text-shadow: 0 0 10px #f0227a, 0 0 30px rgba(240,34,122,0.55), 0 0 60px rgba(240,34,122,0.2); }
  65%  { color: #22ff66; text-shadow: 0 0 10px #22ff66, 0 0 30px rgba(34,255,102,0.55), 0 0 60px rgba(34,255,102,0.2); }
  100% { color: #22f0db; text-shadow: 0 0 10px #22f0db, 0 0 30px rgba(34,240,219,0.5),  0 0 60px rgba(34,240,219,0.2); }
}
.subscriptions-text {
  animation: subs-load-color 1.8s ease-out forwards;
}
/* ── SUBSCRIPTIONS scroll-blink (fires on re-entry into viewport) ── */
@keyframes subs-scroll-blink {
  0%   { color: #22f0db; text-shadow: 0 0 10px #22f0db, 0 0 30px rgba(34,240,219,0.5), 0 0 60px rgba(34,240,219,0.2); }
  40%  { color: #ff6666; text-shadow: 0 0 16px #ff6666, 0 0 40px rgba(255,80,80,0.55), 0 0 70px rgba(255,80,80,0.25); }
  100% { color: #22f0db; text-shadow: 0 0 10px #22f0db, 0 0 30px rgba(34,240,219,0.5), 0 0 60px rgba(34,240,219,0.2); }
}
.subscriptions-blink {
  animation: subs-scroll-blink 2s ease-in-out forwards !important;
}

/* ── Header wordmark sweep ── */
@keyframes wordmarkSweep {
  0%   { background-position: 0% 50%; }
  100% { background-position: 250% 50%; }
}
.brand-wordmark {
  background: linear-gradient(90deg, #5b7a9c, #22f0db, #4f8cff, #7b5cff, #5b7a9c);
  background-size: 250% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  color: transparent;
  filter: drop-shadow(0 0 8px rgba(34,240,219,0.5));
  animation: wordmarkSweep 3.5s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .brand-wordmark {
    animation: none;
    background: #22f0db;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    -webkit-background-clip: text;
  }
}

/* ── Feature card hover — reduced glow ── */
.feature-card {
  position: relative;
  will-change: transform;
  transition: transform 0.28s ease, border-color 0.28s ease, box-shadow 0.28s ease;
}
.feature-card::before {
  content: '';
  position: absolute;
  inset: -10px;
  border-radius: 18px;
  filter: blur(22px);
  opacity: 0.12;
  transition: opacity 0.28s ease, transform 0.28s ease;
  pointer-events: none;
  z-index: -1;
}
.feature-card[data-accent="cyan"]::before  { background: #22f0db; }
.feature-card[data-accent="purple"]::before { background: #b14bff; }
.feature-card[data-accent="green"]::before  { background: #22ff66; }
.feature-card[data-accent="pink"]::before   { background: #f0227a; }
.feature-card:hover { transform: translateY(-8px); }
.feature-card[data-accent="cyan"]:hover   { border-color: rgba(34,240,219,0.4) !important;  box-shadow: 0 0 12px rgba(34,240,219,0.12), 0 6px 24px rgba(0,0,0,0.35) !important; }
.feature-card[data-accent="purple"]:hover { border-color: rgba(177,75,255,0.4) !important;  box-shadow: 0 0 12px rgba(177,75,255,0.12), 0 6px 24px rgba(0,0,0,0.35) !important; }
.feature-card[data-accent="green"]:hover  { border-color: rgba(34,255,102,0.4) !important;  box-shadow: 0 0 12px rgba(34,255,102,0.12), 0 6px 24px rgba(0,0,0,0.35) !important; }
.feature-card[data-accent="pink"]:hover   { border-color: rgba(240,34,122,0.4) !important;  box-shadow: 0 0 12px rgba(240,34,122,0.12), 0 6px 24px rgba(0,0,0,0.35) !important; }
.feature-card:hover::before { opacity: 0.32; transform: scale(1.05); }

/* ── Pricing card hover — lift only, minimal glow ── */
.pricing-card {
  position: relative;
  will-change: transform;
  transition: transform 0.28s ease, border-color 0.28s ease, box-shadow 0.28s ease;
}
.pricing-card::before {
  content: '';
  position: absolute;
  inset: -14px;
  border-radius: 22px;
  filter: blur(30px);
  opacity: 0;
  transition: opacity 0.28s ease;
  pointer-events: none;
  z-index: -1;
}
.pricing-card[data-accent="cyan"]::before { background: #22f0db; }
.pricing-card[data-accent="mag"]::before  { background: #b14bff; }
.pricing-card:hover { transform: translateY(-8px); }
.pricing-card[data-accent="cyan"]:hover { border-color: rgba(34,240,219,0.45) !important; box-shadow: 0 6px 28px rgba(0,0,0,0.4) !important; }
.pricing-card[data-accent="mag"]:hover  { border-color: rgba(177,75,255,0.5) !important;  box-shadow: 0 0 40px rgba(177,75,255,0.35), 0 6px 28px rgba(0,0,0,0.4) !important; }
.pricing-card:hover::before { opacity: 0.18; }

/* ── Donate card hover ── */
.donate-card {
  position: relative;
  will-change: transform;
  transition: transform 0.28s ease, box-shadow 0.28s ease;
}
.donate-card::before {
  content: '';
  position: absolute;
  inset: -14px;
  border-radius: 22px;
  filter: blur(32px);
  background: #22ff66;
  opacity: 0.08;
  transition: opacity 0.28s ease;
  pointer-events: none;
  z-index: -1;
}
.donate-card:hover { transform: translateY(-8px); box-shadow: 0 0 32px rgba(34,255,102,0.35), 0 0 80px rgba(34,255,102,0.12), inset 0 0 40px rgba(34,255,102,0.03) !important; }
.donate-card:hover::before { opacity: 0.3; }
`;

function StarField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    function resize() {
      if (!canvas || !ctx) return;
      canvas.width = window.innerWidth;
      canvas.height = document.documentElement.scrollHeight;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < 180; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const r = Math.random() * 1.2 + 0.2;
        const alpha = Math.random() * 0.5 + 0.1;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${Math.random() > 0.6 ? "34,240,219" : "255,255,255"},${alpha})`;
        ctx.fill();
      }
    }
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  return <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }} />;
}

function PerspectiveGrid() {
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>
      <div style={{
        position: "absolute", bottom: 0, left: "-50%", right: "-50%", height: "60vh",
        backgroundImage: `linear-gradient(rgba(34,240,219,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(34,240,219,0.07) 1px, transparent 1px)`,
        backgroundSize: "60px 60px",
        transform: "perspective(600px) rotateX(55deg)", transformOrigin: "50% 100%",
        maskImage: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 80%)",
        WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 80%)",
      }} />
    </div>
  );
}

function GlowBlobs() {
  return (
    <>
      <div style={{ position: "fixed", top: "10%", left: "5%", width: 600, height: 400, background: "radial-gradient(ellipse, rgba(34,240,219,0.07) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 }} />
      <div style={{ position: "fixed", top: "5%", right: "0%", width: 500, height: 400, background: "radial-gradient(ellipse, rgba(177,75,255,0.08) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 }} />
    </>
  );
}

function CornerBracket({ color = C.cyan }: { color?: string }) {
  return <div style={{ position: "absolute", top: 14, left: 14, width: 18, height: 18, borderTop: `2px solid ${color}`, borderLeft: `2px solid ${color}`, boxShadow: `0 0 6px ${color}, 0 0 12px ${color}40`, pointerEvents: "none" }} />;
}

function SectionLabel({ children, color = C.cyan }: { children: string; color?: string }) {
  return <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 800, letterSpacing: "0.2em", color, textShadow: `0 0 8px ${color}, 0 0 16px ${color}60`, marginBottom: 16, textTransform: "uppercase" }}>{children}</div>;
}

function styledInput(accentColor: string): React.CSSProperties {
  return {
    width: "100%", background: "rgba(255,255,255,0.04)",
    border: `1px solid rgba(${accentColor},0.2)`, borderRadius: 6,
    padding: "10px 14px", color: "#fff",
    fontFamily: "'Space Grotesk', sans-serif", fontSize: 14,
    outline: "none", boxSizing: "border-box",
  };
}

/* ── SVG icons ── */
function IconPeople({ color }: { color: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="7" r="3" />
      <path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" opacity="0.7" />
      <path d="M21 21v-2a4 4 0 0 0-3-3.87" opacity="0.7" />
    </svg>
  );
}
function IconBell({ color }: { color: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}
function IconLink({ color }: { color: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}
function IconBarChart({ color }: { color: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6"  y1="20" x2="6"  y2="14" />
      <line x1="2"  y1="20" x2="22" y2="20" />
    </svg>
  );
}

const FEATURE_CARDS = [
  {
    icon: <IconPeople color={C.cyan} />,
    accent: "cyan",
    iconColor: C.cyan,
    title: "Customer Management",
    body: "Add, track and manage all your subscribers from a clean mobile app. See who's active, expiring, or lapsed at a glance.",
  },
  {
    icon: <IconBell color="#b14bff" />,
    accent: "purple",
    iconColor: "#b14bff",
    title: "Renewal Reminders",
    body: "Automated push notifications 7 days before each subscription expires, so you never miss a renewal.",
  },
  {
    icon: <IconLink color="#22ff66" />,
    accent: "green",
    iconColor: "#22ff66",
    title: "Custom Signup Links",
    body: "Each reseller gets a unique link to share with their customers. New signups flow straight into their inbox.",
  },
  {
    icon: <IconBarChart color="#f0227a" />,
    accent: "pink",
    iconColor: "#f0227a",
    title: "Analytics & Export",
    body: "Track revenue, active vs expired counts, and export your full customer list to CSV anytime.",
  },
];

function SignupModal({ open, onClose, plan }: { open: boolean; onClose: () => void; plan: "monthly" | "annual" }) {
  const [form, setForm] = useState({ businessName: "", email: "" });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.businessName || !form.email) { toast({ title: "All fields required", variant: "destructive" }); return; }
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/billing/checkout`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan }) });
      const d = await res.json() as { url?: string; error?: string };
      if (d.url) window.location.href = d.url;
      else toast({ title: d.error ?? "Connect Stripe in the Integrations tab first", variant: "destructive" });
    } catch { toast({ title: "Network error", variant: "destructive" }); }
    finally { setLoading(false); }
  }

  if (!open) return null;
  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)", zIndex: 1000 }} />
      <div className="modal-gradient-border" style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", zIndex: 1001, width: "min(520px, 94vw)", background: "#0d0d1f", border: "1px solid rgba(177,75,255,0.3)", borderRadius: 12, boxShadow: "0 0 40px rgba(177,75,255,0.2), 0 0 80px rgba(34,240,219,0.1)", padding: "40px 36px 36px" }}>
        <button onClick={onClose} style={{ position: "absolute", top: 16, right: 16, width: 30, height: 30, border: "1px solid rgba(255,255,255,0.2)", borderRadius: 4, background: "transparent", color: C.gray, cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
        <h2 style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 20, fontWeight: 700, color: C.cyan, textShadow: C.cyanGlow, letterSpacing: "0.12em", marginBottom: 10 }}>INITIALIZE ACCOUNT</h2>
        <p style={{ color: C.gray, fontSize: 13, lineHeight: 1.6, marginBottom: 28, fontFamily: "'Space Grotesk', sans-serif" }}>Enter your details and you'll be taken to secure checkout.<br />Your API key appears immediately after payment.</p>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {[{ label: "BUSINESS NAME", key: "businessName", placeholder: "Acme Subscriptions", type: "text" }, { label: "EMAIL ADDRESS", key: "email", placeholder: "you@yourbusiness.com", type: "email" }].map(({ label, key, placeholder, type }) => (
            <div key={key}>
              <label style={{ display: "block", fontFamily: "'JetBrains Mono', monospace", fontSize: 10, letterSpacing: "0.2em", color: C.cyan, textShadow: C.cyanGlowSm, marginBottom: 8 }}>{label}</label>
              <input required type={type} placeholder={placeholder} value={form[key as keyof typeof form]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                style={{ ...styledInput("34,240,219"), border: "1px solid rgba(34,240,219,0.2)" }}
                onFocus={(e) => { e.target.style.borderColor = C.cyan; e.target.style.boxShadow = "0 0 8px rgba(34,240,219,0.25)"; }}
                onBlur={(e) => { e.target.style.borderColor = "rgba(34,240,219,0.2)"; e.target.style.boxShadow = "none"; }}
              />
            </div>
          ))}
          <button type="submit" disabled={loading} className="mag-btn-pulse"
            style={{ padding: "13px 0", background: "transparent", border: `1px solid ${C.mag}`, borderRadius: 6, color: C.mag, fontFamily: "'Orbitron', sans-serif", fontSize: 12, fontWeight: 600, letterSpacing: "0.16em", cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1 }}>
            {loading ? "CONNECTING…" : "PROCEED TO PAYMENT →"}
          </button>
        </form>
        <p style={{ marginTop: 14, fontSize: 11, color: "rgba(154,163,178,0.5)", fontFamily: "'JetBrains Mono', monospace", letterSpacing: "0.08em" }}>
          {plan === "annual" ? "Annual plan — $249 / year" : "Monthly plan — $29 / month"}
        </p>
      </div>
    </>
  );
}

function DonateModal({ open, onClose, amount }: { open: boolean; onClose: () => void; amount: string }) {
  const [form, setForm] = useState({ businessName: "", email: "" });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const amountNum = parseFloat(amount) || 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.businessName || !form.email) { toast({ title: "All fields required", variant: "destructive" }); return; }
    const cents = Math.round(amountNum * 100);
    if (cents < 100) { toast({ title: "Minimum donation is $1", variant: "destructive" }); return; }
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/billing/donations/checkout`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ amount: cents }) });
      const d = await res.json() as { url?: string; error?: string };
      if (d.url) window.location.href = d.url;
      else toast({ title: d.error ?? "Connect Stripe in the Integrations tab first", variant: "destructive" });
    } catch { toast({ title: "Network error", variant: "destructive" }); }
    finally { setLoading(false); }
  }

  if (!open) return null;
  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)", zIndex: 1000 }} />
      <div className="donate-gradient-border" style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", zIndex: 1001, width: "min(520px, 94vw)", background: "#070f0a", border: `1px solid ${C.greenBorder}`, borderRadius: 12, boxShadow: `0 0 40px rgba(34,255,102,0.15), 0 0 80px rgba(34,255,102,0.08)`, padding: "40px 36px 36px" }}>
        <button onClick={onClose} style={{ position: "absolute", top: 16, right: 16, width: 30, height: 30, border: "1px solid rgba(255,255,255,0.2)", borderRadius: 4, background: "transparent", color: C.gray, cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
        <h2 style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 20, fontWeight: 700, color: C.green, textShadow: C.greenGlow, letterSpacing: "0.12em", marginBottom: 10 }}>SUPPORT THE PROJECT</h2>
        <div style={{ display: "inline-block", background: "rgba(34,255,102,0.08)", border: `1px solid ${C.greenBorder}`, borderRadius: 8, padding: "8px 20px", marginBottom: 20 }}>
          <span style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 28, fontWeight: 800, color: C.green, textShadow: C.greenGlow }}>${amountNum > 0 ? amountNum.toFixed(2) : "0.00"}</span>
        </div>
        <p style={{ color: C.gray, fontSize: 13, lineHeight: 1.6, marginBottom: 28, fontFamily: "'Space Grotesk', sans-serif" }}>Enter your details to proceed to secure checkout.<br />No account required — instant, one-off payment.</p>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {[{ label: "YOUR NAME", key: "businessName", placeholder: "Jane Smith", type: "text" }, { label: "EMAIL ADDRESS", key: "email", placeholder: "you@example.com", type: "email" }].map(({ label, key, placeholder, type }) => (
            <div key={key}>
              <label style={{ display: "block", fontFamily: "'JetBrains Mono', monospace", fontSize: 10, letterSpacing: "0.2em", color: C.green, textShadow: C.greenGlowSm, marginBottom: 8 }}>{label}</label>
              <input required type={type} placeholder={placeholder} value={form[key as keyof typeof form]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                style={{ ...styledInput("34,255,102"), border: "1px solid rgba(34,255,102,0.2)" }}
                onFocus={(e) => { e.target.style.borderColor = C.green; e.target.style.boxShadow = "0 0 8px rgba(34,255,102,0.25)"; }}
                onBlur={(e) => { e.target.style.borderColor = "rgba(34,255,102,0.2)"; e.target.style.boxShadow = "none"; }}
              />
            </div>
          ))}
          <button type="submit" disabled={loading}
            style={{ padding: "13px 0", background: "transparent", border: `1px solid ${C.green}`, borderRadius: 6, color: C.green, fontFamily: "'Orbitron', sans-serif", fontSize: 12, fontWeight: 600, letterSpacing: "0.16em", cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1, boxShadow: loading ? "none" : C.greenGlow, textShadow: C.greenGlowSm }}>
            {loading ? "CONNECTING…" : "PROCEED TO PAYMENT →"}
          </button>
        </form>
      </div>
    </>
  );
}

export default function LandingPage() {
  const [, setLocation] = useLocation();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<"monthly" | "annual">("monthly");
  const [donateAmount, setDonateAmount] = useState("15");
  const [donateLoading, setDonateLoading] = useState(false);
  const { toast } = useToast();

  // ── Scroll-blink on SUBSCRIPTIONS text ──
  const subsRef = useRef<HTMLSpanElement>(null);
  const [blinkKey, setBlinkKey] = useState(0);
  const loadedRef = useRef(false);
  useEffect(() => {
    const el = subsRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!loadedRef.current) { loadedRef.current = true; return; }
          setBlinkKey((k) => k + 1);
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  async function handleDonate() {
    const cents = Math.round(parseFloat(donateAmount) * 100);
    if (!donateAmount || cents < 100) { toast({ title: "Minimum donation is $1", variant: "destructive" }); return; }
    setDonateLoading(true);
    try {
      const res = await fetch(`${BASE}/api/billing/donations/checkout`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ amount: cents }) });
      const d = await res.json() as { url?: string; error?: string };
      if (d.url) window.location.href = d.url;
      else toast({ title: d.error ?? "Connect Stripe in the Integrations tab first", variant: "destructive" });
    } catch { toast({ title: "Network error", variant: "destructive" }); }
    finally { setDonateLoading(false); }
  }

  function openSignupModal(plan: "monthly" | "annual") { setSelectedPlan(plan); setModalOpen(true); }

  const navLink: React.CSSProperties = { fontFamily: "'Space Grotesk', sans-serif", fontSize: 14, color: C.gray, textDecoration: "none", cursor: "pointer" };

  return (
    <div style={{ background: C.bg, color: "#e8eaf0", minHeight: "100vh", position: "relative", overflowX: "hidden" }}>
      <style>{GLOBAL_CSS}</style>
      <StarField />
      <GlowBlobs />

      {/* ═══ HEADER ═══ */}
      <header style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, height: 68, display: "flex", alignItems: "center", padding: "0 32px", justifyContent: "space-between", background: "rgba(10,10,20,0.85)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(34,240,219,0.12)" }}>
        <div onClick={() => setLocation("/")} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          <svg width="46" height="46" viewBox="0 0 46 46" fill="none" style={{ filter: "drop-shadow(0 0 6px #22f0db) drop-shadow(0 0 12px rgba(34,240,219,0.4))", flexShrink: 0 }}>
            <ellipse cx="23" cy="23" rx="21" ry="21" stroke="#22f0db" strokeWidth="1.2" strokeDasharray="5 3" opacity="0.5" />
            <ellipse cx="23" cy="23" rx="14" ry="14" stroke="#4ab8ff" strokeWidth="1" strokeDasharray="3 4" opacity="0.6" transform="rotate(45 23 23)" />
            <text x="23" y="29" textAnchor="middle" fontFamily="'Orbitron', sans-serif" fontWeight="800" fontSize="18" fill="url(#sGrad)">S</text>
            <polyline points="36,10 40,8 38,12" stroke="#22f0db" strokeWidth="1.5" strokeLinejoin="round" fill="none" opacity="0.8" />
            <polyline points="10,36 6,38 8,34" stroke="#4ab8ff" strokeWidth="1.5" strokeLinejoin="round" fill="none" opacity="0.8" />
            <defs>
              <linearGradient id="sGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#22f0db" />
                <stop offset="100%" stopColor="#4a90d9" />
              </linearGradient>
            </defs>
          </svg>
          <div>
            <div className="brand-wordmark" style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 15, fontWeight: 800, letterSpacing: "0.2em", lineHeight: 1 }}>SUBSCRIPT</div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 8, color: "rgba(154,180,200,0.5)", letterSpacing: "0.13em", marginTop: 4, textTransform: "uppercase" }}>SMART SUBSCRIPTION SOLUTIONS</div>
          </div>
        </div>
        <nav style={{ display: "flex", gap: 32 }} className="hidden md:flex">
          {["Features", "Pricing"].map((l) => (
            <a key={l} href={`#${l.toLowerCase()}`} style={navLink}
              onMouseOver={(e) => (e.currentTarget.style.color = "#fff")}
              onMouseOut={(e) => (e.currentTarget.style.color = C.gray)}>{l}</a>
          ))}
        </nav>
        <button onClick={() => openSignupModal("monthly")}
          style={{ background: "transparent", border: `1px solid ${C.mag}`, borderRadius: 8, padding: "8px 20px", color: C.mag, fontFamily: "'Orbitron', sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: "0.18em", cursor: "pointer", boxShadow: C.magGlowSm, textShadow: C.magGlowSm }}
          onMouseOver={(e) => { e.currentTarget.style.boxShadow = C.magGlow; e.currentTarget.style.background = "rgba(177,75,255,0.06)"; }}
          onMouseOut={(e) => { e.currentTarget.style.boxShadow = C.magGlowSm; e.currentTarget.style.background = "transparent"; }}>
          LAUNCH ✦
        </button>
      </header>

      {/* ═══ HERO ═══ */}
      <section style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "120px 24px 80px", position: "relative", zIndex: 1 }}>
        <PerspectiveGrid />
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, border: `1px solid ${C.cyan}`, borderRadius: 100, padding: "6px 18px", background: "rgba(34,240,219,0.04)", boxShadow: "0 0 12px rgba(34,240,219,0.15), 0 8px 28px rgba(34,240,219,0.18)", marginBottom: 40, position: "relative", zIndex: 1 }}>
          <span style={{ fontSize: 14 }}>⚡</span>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, letterSpacing: "0.22em", color: C.cyan, textShadow: C.cyanGlowSm }}>NEXT-GEN SUBSCRIPTION MANAGEMENT</span>
        </div>
        {/* Headline — SUBSCRIPTIONS full size cyan (color-sweeps on load), SUPERCHARGED ~62% silver-gray */}
        <h1 style={{ fontFamily: "'Orbitron', sans-serif", lineHeight: 1.0, marginBottom: 10, position: "relative", zIndex: 1 }}>
          <span
            ref={subsRef}
            key={blinkKey}
            className={blinkKey > 0 ? "subscriptions-blink" : "subscriptions-text"}
            style={{ display: "block", fontSize: "clamp(40px, 8vw, 88px)", fontWeight: 900, letterSpacing: "0.05em" }}
          >SUBSCRIPTIONS.</span>
          <span style={{ display: "block", fontSize: "clamp(25px, 5vw, 57px)", fontWeight: 900, color: "#a0aab8", textShadow: "0 0 8px rgba(160,170,184,0.25)", letterSpacing: "0.05em", marginTop: 6 }}>SUPERCHARGED.</span>
        </h1>
        <p style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(14px, 2vw, 18px)", color: C.gray, maxWidth: 600, lineHeight: 1.7, marginTop: 24, marginBottom: 44, position: "relative", zIndex: 1 }}>
          The only tool your reseller business needs to track customers, automate renewals, and scale revenue — from the future.
        </p>
        <button onClick={() => openSignupModal("monthly")}
          style={{ background: "transparent", border: `1px solid ${C.cyan}`, borderRadius: 8, padding: "14px 40px", color: C.cyan, fontFamily: "'Orbitron', sans-serif", fontSize: 13, fontWeight: 700, letterSpacing: "0.18em", cursor: "pointer", boxShadow: C.cyanGlow, textShadow: C.cyanGlow, position: "relative", zIndex: 1 }}
          onMouseOver={(e) => { e.currentTarget.style.background = "rgba(34,240,219,0.06)"; }}
          onMouseOut={(e) => { e.currentTarget.style.background = "transparent"; }}>
          INITIATE ACCESS →
        </button>
      </section>

      {/* ═══ STATS — each in its own dark card ═══ */}
      <section style={{ borderTop: "1px solid rgba(34,240,219,0.1)", borderBottom: "1px solid rgba(34,240,219,0.1)", padding: "48px 24px", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 24, textAlign: "center" }}>
          {[
            { icon: "🌌", value: "2,847", label: "Active Resellers" },
            { icon: "⚡", value: "$1.2M", label: "Managed Monthly" },
            { icon: "🎯", value: "99.9%", label: "Uptime" },
          ].map((s) => (
            <div key={s.label} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(34,240,219,0.14)", borderRadius: 12, padding: "28px 20px", backdropFilter: "blur(8px)" }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontFamily: "'Orbitron', sans-serif", fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 800, color: C.cyan, textShadow: C.cyanGlow, letterSpacing: "0.04em" }}>{s.value}</div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, letterSpacing: "0.18em", color: C.gray, textTransform: "uppercase", marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ FEATURES ═══ */}
      <section id="features" style={{ padding: "100px 24px", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <SectionLabel>// SYSTEM CAPABILITIES</SectionLabel>
            {/* Entire heading is white, split across two lines */}
            <h2 style={{ fontFamily: "'Chakra Petch', sans-serif", fontSize: "clamp(28px, 4vw, 44px)", fontWeight: 700, color: "#ffffff", marginBottom: 14, letterSpacing: "0.02em", lineHeight: 1.2 }}>
              Built for resellers who<br />mean business
            </h2>
            <p style={{ color: C.gray, fontSize: 16, fontFamily: "'Space Grotesk', sans-serif" }}>Everything you need to run a subscription empire, in one place.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
            {FEATURE_CARDS.map((card) => (
              <div
                key={card.title}
                className="feature-card"
                data-accent={card.accent}
                style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "32px 28px 28px", backdropFilter: "blur(8px)" }}
              >
                <CornerBracket color={card.iconColor} />
                <div style={{ width: 44, height: 44, borderRadius: 10, background: `${card.iconColor}15`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18, border: `1px solid ${card.iconColor}25`, filter: `drop-shadow(0 0 6px ${card.iconColor}80)` }}>
                  {card.icon}
                </div>
                <h3 style={{ fontFamily: "'Chakra Petch', sans-serif", fontSize: 16, fontWeight: 600, color: "#e8eaf0", marginBottom: 10, letterSpacing: "0.02em" }}>{card.title}</h3>
                <p style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 14, color: C.gray, lineHeight: 1.7 }}>{card.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ PRICING ═══ */}
      <section id="pricing" style={{ padding: "100px 24px", borderTop: "1px solid rgba(34,240,219,0.08)", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <SectionLabel>// PRICING MATRIX</SectionLabel>
            <h2 style={{ fontFamily: "'Chakra Petch', sans-serif", fontSize: "clamp(28px, 4vw, 44px)", fontWeight: 700, color: "#e8eaf0", marginBottom: 14 }}>One price. Everything included.</h2>
            <p style={{ color: C.gray, fontSize: 15, fontFamily: "'Space Grotesk', sans-serif" }}>No hidden fees. No per-seat charges. Cancel anytime.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
            {([
              {
                name: "Monthly", badge: null, price: "$29", period: "/ per month",
                sub: "Billed monthly. Cancel anytime.",
                features: ["Unlimited subscribers", "Customer signup link", "Push notifications", "CSV export", "New signup inbox"],
                plan: "monthly" as const, accent: C.cyan, accentGlow: C.cyanGlowSm, accentKey: "cyan",
                borderColor: "rgba(34,240,219,0.2)",
                boxShadow: "none",
              },
              {
                name: "Annual", badge: "BEST VALUE", price: "$249", period: "/ per year · save $99",
                sub: "Billed once yearly. Best value.",
                features: ["Everything in Monthly", "Priority support", "Early access to features", "Save $99 per year"],
                plan: "annual" as const, accent: C.mag, accentGlow: C.magGlowSm, accentKey: "mag",
                borderColor: "rgba(177,75,255,0.4)",
                boxShadow: "0 0 60px rgba(177,75,255,0.45), 0 0 120px rgba(177,75,255,0.22), 0 0 200px rgba(177,75,255,0.1)",
              },
            ]).map((p) => (
              <div
                key={p.name}
                className="pricing-card"
                data-accent={p.accentKey}
                style={{ background: "rgba(255,255,255,0.025)", border: `1px solid ${p.borderColor}`, borderRadius: 14, padding: "36px 32px", boxShadow: p.boxShadow, backdropFilter: "blur(8px)" }}
              >
                {/* BEST VALUE — green outlined pill */}
                {p.badge && (
                  <div style={{ position: "absolute", top: -13, left: "50%", transform: "translateX(-50%)", background: "transparent", border: `1.5px solid ${C.green}`, borderRadius: 100, padding: "4px 14px", fontFamily: "'Orbitron', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.2em", color: C.green, textShadow: C.greenGlowSm, boxShadow: `0 0 8px rgba(34,255,102,0.3)`, whiteSpace: "nowrap" }}>{p.badge}</div>
                )}
                <div style={{ fontFamily: "'Chakra Petch', sans-serif", fontSize: 13, letterSpacing: "0.16em", color: C.gray, textTransform: "uppercase", marginBottom: 18 }}>{p.name}</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 6 }}>
                  <span style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 48, fontWeight: 800, color: p.accent, textShadow: p.accentGlow, letterSpacing: "-0.02em" }}>{p.price}</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: C.gray }}>{p.period}</span>
                </div>
                <p style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, color: "rgba(154,163,178,0.7)", marginBottom: 28 }}>{p.sub}</p>
                <ul style={{ listStyle: "none", padding: 0, margin: "0 0 32px", display: "flex", flexDirection: "column", gap: 10 }}>
                  {p.features.map((f) => (
                    <li key={f} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      {/* ▸ green arrow marker */}
                      <span style={{ color: C.green, textShadow: C.greenGlowSm, flexShrink: 0, fontSize: 13 }}>▸</span>
                      <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 14, color: "rgba(232,234,240,0.8)" }}>{f}</span>
                    </li>
                  ))}
                </ul>
                <button onClick={() => openSignupModal(p.plan)}
                  style={{ width: "100%", padding: "13px 0", background: "transparent", border: `1px solid ${p.accent}`, borderRadius: 7, color: p.accent, fontFamily: "'Orbitron', sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: "0.18em", cursor: "pointer", boxShadow: p.accentGlow, textShadow: p.accentGlow }}
                  onMouseOver={(e) => { e.currentTarget.style.background = p.plan === "annual" ? "rgba(177,75,255,0.08)" : "rgba(34,240,219,0.06)"; }}
                  onMouseOut={(e) => { e.currentTarget.style.background = "transparent"; }}>
                  GET STARTED
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ DONATIONS ═══ */}
      <section style={{ padding: "100px 24px", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 560, margin: "0 auto" }}>
          <div style={{
            position: "relative",
            backgroundImage: `
              linear-gradient(rgba(45,255,92,0.025) 1px, transparent 1px),
              linear-gradient(90deg, rgba(45,255,92,0.025) 1px, transparent 1px),
              linear-gradient(160deg, #06091c 0%, #080c20 50%, #06091a 100%)
            `,
            backgroundSize: "44px 44px, 44px 44px, 100% 100%",
            border: "1.5px solid #2dff5c",
            borderRadius: 22,
            boxShadow: `0 0 28px rgba(45,255,92,0.72), 0 0 60px rgba(45,255,92,0.42), 0 0 110px rgba(45,255,92,0.22), 0 0 180px rgba(45,255,92,0.08)`,
            padding: "44px 48px 44px",
            textAlign: "center",
          }}>
            {/* Label */}
            <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 600, color: "#2dff5c", letterSpacing: "0.24em", marginBottom: 16, textShadow: "0 0 10px rgba(45,255,92,0.65)" }}>
              // SUPPORT THE PROJECT
            </p>

            {/* Heading */}
            <h2 style={{ fontFamily: "'Chakra Petch', sans-serif", fontSize: 33, fontWeight: 700, color: "#ffffff", marginBottom: 14, letterSpacing: "0.01em", lineHeight: 1.15 }}>
              Buy us a coffee
            </h2>

            {/* Description */}
            <p style={{ color: "#6e7a8a", fontSize: 13.5, lineHeight: 1.72, fontFamily: "'Space Grotesk', sans-serif", maxWidth: 370, marginLeft: "auto", marginRight: "auto", marginBottom: 30 }}>
              Like what we're building? Chip in any amount — no account, no sign-up. Straight to secure checkout.
            </p>

            {/* Preset buttons — clicking one sets the amount in the input below */}
            <div style={{ display: "flex", gap: 10, justifyContent: "center", marginBottom: 16 }}>
              {["5", "15", "25", "50"].map((a) => {
                const active = donateAmount === a;
                return (
                  <button key={a} type="button" onClick={() => setDonateAmount(a)}
                    style={{
                      width: 82,
                      padding: "11px 0",
                      background: active ? "rgba(45,255,92,0.13)" : "rgba(8,12,26,0.85)",
                      border: `1px solid ${active ? "#2dff5c" : "rgba(45,255,92,0.55)"}`,
                      borderRadius: 8,
                      color: "#2dff5c",
                      fontFamily: "'Orbitron', sans-serif",
                      fontSize: 13, fontWeight: 700,
                      cursor: "pointer",
                      boxShadow: active
                        ? `0 0 14px rgba(45,255,92,0.55), 0 0 28px rgba(45,255,92,0.22)`
                        : `0 0 5px rgba(45,255,92,0.18)`,
                      textShadow: "0 0 7px rgba(45,255,92,0.55)",
                      transition: "all 0.14s",
                      letterSpacing: "0.05em",
                    }}
                    onMouseOver={(e) => { e.currentTarget.style.borderColor = "#2dff5c"; e.currentTarget.style.boxShadow = `0 0 14px rgba(45,255,92,0.55), 0 0 28px rgba(45,255,92,0.22)`; }}
                    onMouseOut={(e) => { if (!active) { e.currentTarget.style.borderColor = "rgba(45,255,92,0.55)"; e.currentTarget.style.boxShadow = `0 0 5px rgba(45,255,92,0.18)`; } }}
                  >
                    ${a}
                  </button>
                );
              })}
            </div>

            {/* Amount input — shows preset value or custom typed value */}
            <div style={{ display: "flex", marginBottom: 16, border: "1px solid rgba(45,255,92,0.6)", borderRadius: 10, overflow: "hidden", background: "rgba(5,9,20,0.85)", boxShadow: "0 0 12px rgba(45,255,92,0.2)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 62, background: "rgba(45,255,92,0.07)", borderRight: "1px solid rgba(45,255,92,0.38)", flexShrink: 0 }}>
                <span style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 20, fontWeight: 700, color: "#2dff5c", textShadow: "0 0 12px rgba(45,255,92,0.75)" }}>$</span>
              </div>
              <input
                type="number" min="1" step="0.01" placeholder="0.00"
                value={donateAmount}
                onChange={(e) => setDonateAmount(e.target.value)}
                style={{ flex: 1, padding: "17px 18px", background: "transparent", border: "none", color: donateAmount ? "#2dff5c" : "#4a5468", fontFamily: "'Orbitron', sans-serif", fontSize: 18, fontWeight: 600, outline: "none", letterSpacing: "0.07em", minWidth: 0, caretColor: "#2dff5c" }}
                onFocus={(e) => { const p = e.target.parentElement as HTMLElement; p.style.borderColor = "#2dff5c"; p.style.boxShadow = "0 0 18px rgba(45,255,92,0.38)"; }}
                onBlur={(e) => { const p = e.target.parentElement as HTMLElement; p.style.borderColor = "rgba(45,255,92,0.6)"; p.style.boxShadow = "0 0 12px rgba(45,255,92,0.2)"; }}
              />
            </div>

            {/* DONATE — direct Stripe checkout */}
            <button
              onClick={handleDonate}
              disabled={donateLoading}
              style={{
                width: "100%",
                padding: "17px 0",
                background: "rgba(5,10,7,0.92)",
                border: "1.5px solid #2dff5c",
                borderRadius: 9,
                color: "#2dff5c",
                fontFamily: "'Orbitron', sans-serif",
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: "0.24em",
                cursor: donateLoading ? "not-allowed" : "pointer",
                opacity: donateLoading ? 0.7 : 1,
                boxShadow: "0 0 22px rgba(45,255,92,0.58), 0 0 44px rgba(45,255,92,0.28), inset 0 0 24px rgba(45,255,92,0.04)",
                textShadow: "0 0 10px rgba(45,255,92,0.65)",
                transition: "all 0.18s ease",
              }}
              onMouseOver={(e) => { if (!donateLoading) { e.currentTarget.style.boxShadow = "0 0 32px rgba(45,255,92,0.75), 0 0 64px rgba(45,255,92,0.4), inset 0 0 28px rgba(45,255,92,0.07)"; e.currentTarget.style.background = "rgba(8,16,10,0.96)"; } }}
              onMouseOut={(e) => { e.currentTarget.style.boxShadow = "0 0 22px rgba(45,255,92,0.58), 0 0 44px rgba(45,255,92,0.28), inset 0 0 24px rgba(45,255,92,0.04)"; e.currentTarget.style.background = "rgba(5,10,7,0.92)"; }}
              onMouseDown={(e) => { if (!donateLoading) e.currentTarget.style.transform = "scale(0.987)"; }}
              onMouseUp={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
            >
              {donateLoading ? "CONNECTING…" : "DONATE →"}
            </button>
          </div>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer style={{ borderTop: "1px solid rgba(34,240,219,0.1)", padding: "28px 32px", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", zIndex: 1 }}>
        <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, letterSpacing: "0.16em", color: "rgba(154,163,178,0.4)", textAlign: "center" }}>
          SUBSCRIPT — Built for subscription businesses everywhere.
        </p>
      </footer>

      <SignupModal open={modalOpen} onClose={() => setModalOpen(false)} plan={selectedPlan} />
    </div>
  );
}
