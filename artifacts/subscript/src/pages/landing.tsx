import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

// ─────────────── Color tokens ───────────────
const C = {
  bg: "#0a0a14",
  bgCard: "rgba(255,255,255,0.03)",
  cyan: "#22f0db",
  cyanDim: "rgba(34,240,219,0.12)",
  cyanGlow: "0 0 8px #22f0db, 0 0 20px rgba(34,240,219,0.4)",
  cyanGlowSm: "0 0 6px #22f0db, 0 0 12px rgba(34,240,219,0.35)",
  mag: "#b14bff",
  magDim: "rgba(177,75,255,0.15)",
  magGlow: "0 0 8px #b14bff, 0 0 20px rgba(177,75,255,0.45)",
  magGlowSm: "0 0 5px #b14bff, 0 0 12px rgba(177,75,255,0.35)",
  gray: "#9aa3b2",
  border: "rgba(34,240,219,0.18)",
  magBorder: "rgba(177,75,255,0.45)",
};

// ─────────────── Star particles ───────────────
function StarField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = document.documentElement.scrollHeight;
      draw();
    };
    function draw() {
      if (!ctx || !canvas) return;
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
  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 0,
      }}
    />
  );
}

// ─────────────── Perspective grid ───────────────
function PerspectiveGrid() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 0,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: "-50%",
          right: "-50%",
          height: "60vh",
          backgroundImage: `
            linear-gradient(rgba(34,240,219,0.07) 1px, transparent 1px),
            linear-gradient(90deg, rgba(34,240,219,0.07) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
          transform: "perspective(600px) rotateX(55deg)",
          transformOrigin: "50% 100%",
          maskImage: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 80%)",
          WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 80%)",
        }}
      />
    </div>
  );
}

// ─────────────── Glow blobs ───────────────
function GlowBlobs() {
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: "10%",
          left: "5%",
          width: 600,
          height: 400,
          background: "radial-gradient(ellipse, rgba(34,240,219,0.07) 0%, transparent 70%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "5%",
          right: "0%",
          width: 500,
          height: 400,
          background: "radial-gradient(ellipse, rgba(177,75,255,0.08) 0%, transparent 70%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "55%",
          left: "35%",
          width: 700,
          height: 350,
          background: "radial-gradient(ellipse, rgba(177,75,255,0.05) 0%, transparent 70%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />
    </>
  );
}

// ─────────────── Corner bracket ───────────────
function CornerBracket({ color = C.cyan }: { color?: string }) {
  return (
    <div
      style={{
        position: "absolute",
        top: 14,
        left: 14,
        width: 18,
        height: 18,
        borderTop: `2px solid ${color}`,
        borderLeft: `2px solid ${color}`,
        boxShadow: `0 0 6px ${color}, 0 0 12px ${color}40`,
        pointerEvents: "none",
      }}
    />
  );
}

// ─────────────── Glowing pill label ───────────────
function SectionLabel({ children }: { children: string }) {
  return (
    <div
      style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 11,
        letterSpacing: "0.18em",
        color: C.cyan,
        textTransform: "uppercase",
        textShadow: C.cyanGlowSm,
        marginBottom: 16,
      }}
    >
      {children}
    </div>
  );
}

// ─────────────── Signup Modal ───────────────
const MODAL_CSS = `
@keyframes gradient-flow {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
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
@keyframes mag-pulse {
  0%, 100% { box-shadow: 0 0 8px #b14bff, 0 0 18px rgba(177,75,255,0.45); }
  50% { box-shadow: 0 0 12px #b14bff, 0 0 28px rgba(177,75,255,0.6); }
}
.mag-btn-pulse { animation: mag-pulse 2s ease-in-out infinite; }
`;

function SignupModal({
  open,
  onClose,
  plan,
}: {
  open: boolean;
  onClose: () => void;
  plan: "monthly" | "annual" | null;
}) {
  const [form, setForm] = useState({ businessName: "", email: "" });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.businessName || !form.email) {
      toast({ title: "All fields required", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/billing/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: plan ?? "monthly" }),
      });
      const d = await res.json() as { url?: string; error?: string };
      if (d.url) {
        window.location.href = d.url;
      } else {
        toast({ title: d.error ?? "Error — connect Stripe in Integrations tab", variant: "destructive" });
      }
    } catch {
      toast({ title: "Network error", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  if (!open) return null;

  return (
    <>
      <style>{MODAL_CSS}</style>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.75)",
          backdropFilter: "blur(4px)",
          zIndex: 1000,
        }}
      />
      {/* Modal */}
      <div
        className="modal-gradient-border"
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 1001,
          width: "min(520px, 94vw)",
          background: "#0d0d1f",
          border: `1px solid rgba(177,75,255,0.3)`,
          borderRadius: 12,
          boxShadow: `0 0 40px rgba(177,75,255,0.2), 0 0 80px rgba(34,240,219,0.1), inset 0 0 60px rgba(0,0,0,0.5)`,
          padding: "40px 36px 36px",
        }}
      >
        {/* Close */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: 16,
            right: 16,
            width: 30,
            height: 30,
            border: `1px solid rgba(255,255,255,0.2)`,
            borderRadius: 4,
            background: "transparent",
            color: C.gray,
            cursor: "pointer",
            fontSize: 14,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          ✕
        </button>

        <h2
          style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: 20,
            fontWeight: 700,
            color: C.cyan,
            textShadow: C.cyanGlow,
            letterSpacing: "0.12em",
            marginBottom: 10,
          }}
        >
          INITIALIZE ACCOUNT
        </h2>
        <p style={{ color: C.gray, fontSize: 13, lineHeight: 1.6, marginBottom: 28, fontFamily: "'Space Grotesk', sans-serif" }}>
          Enter your details and you'll be taken to secure checkout.
          <br />
          Your API key appears immediately after payment.
        </p>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div>
            <label
              style={{
                display: "block",
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 10,
                letterSpacing: "0.2em",
                color: C.cyan,
                textShadow: C.cyanGlowSm,
                marginBottom: 8,
              }}
            >
              BUSINESS NAME
            </label>
            <input
              required
              value={form.businessName}
              onChange={(e) => setForm((f) => ({ ...f, businessName: e.target.value }))}
              placeholder="Acme Subscriptions"
              style={{
                width: "100%",
                background: "rgba(255,255,255,0.04)",
                border: `1px solid rgba(34,240,219,0.2)`,
                borderRadius: 6,
                padding: "10px 14px",
                color: "#fff",
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: 14,
                outline: "none",
                boxSizing: "border-box",
                transition: "border-color 0.2s, box-shadow 0.2s",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = C.cyan;
                e.target.style.boxShadow = `0 0 8px rgba(34,240,219,0.25)`;
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "rgba(34,240,219,0.2)";
                e.target.style.boxShadow = "none";
              }}
            />
          </div>

          <div>
            <label
              style={{
                display: "block",
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 10,
                letterSpacing: "0.2em",
                color: C.cyan,
                textShadow: C.cyanGlowSm,
                marginBottom: 8,
              }}
            >
              EMAIL ADDRESS
            </label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="you@yourbusiness.com"
              style={{
                width: "100%",
                background: "rgba(255,255,255,0.04)",
                border: `1px solid rgba(34,240,219,0.2)`,
                borderRadius: 6,
                padding: "10px 14px",
                color: "#fff",
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: 14,
                outline: "none",
                boxSizing: "border-box",
                transition: "border-color 0.2s, box-shadow 0.2s",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = C.cyan;
                e.target.style.boxShadow = `0 0 8px rgba(34,240,219,0.25)`;
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "rgba(34,240,219,0.2)";
                e.target.style.boxShadow = "none";
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mag-btn-pulse"
            style={{
              marginTop: 4,
              padding: "13px 0",
              background: "transparent",
              border: `1px solid ${C.mag}`,
              borderRadius: 6,
              color: C.mag,
              fontFamily: "'Orbitron', sans-serif",
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: "0.16em",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
              transition: "opacity 0.2s",
            }}
          >
            {loading ? "CONNECTING…" : "PROCEED TO PAYMENT →"}
          </button>
        </form>

        <p
          style={{
            marginTop: 14,
            fontSize: 11,
            color: "rgba(154,163,178,0.5)",
            fontFamily: "'JetBrains Mono', monospace",
            letterSpacing: "0.08em",
          }}
        >
          {plan === "annual" ? "Annual plan — $249 / year" : "Monthly plan — $29 / month"}
        </p>
      </div>
    </>
  );
}

// ─────────────── Feature card ───────────────
const FEATURE_CARDS = [
  {
    icon: "◉",
    iconColor: C.cyan,
    title: "Customer Management",
    body: "Add, track and manage all your subscribers from a clean dashboard. See who's active, expiring, or lapsed at a glance.",
  },
  {
    icon: "◈",
    iconColor: "#b14bff",
    title: "Renewal Reminders",
    body: "Automated notifications 7 days before each subscription expires, so you never miss a renewal window.",
  },
  {
    icon: "◫",
    iconColor: "#4ade80",
    title: "Custom Signup Links",
    body: "Each reseller gets a unique link to share with their customers. New signups flow straight into their inbox.",
  },
  {
    icon: "◬",
    iconColor: "#f0227a",
    title: "Analytics & Export",
    body: "Track active vs expired counts and export your full customer list to CSV anytime. Data is always yours.",
  },
];

// ─────────────── Main landing component ───────────────
export default function LandingPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<"monthly" | "annual">("monthly");
  const [donateAmount, setDonateAmount] = useState<string>("15");
  const [customDonate, setCustomDonate] = useState("");
  const [donateLoading, setDonateLoading] = useState(false);

  function openModal(plan: "monthly" | "annual") {
    setSelectedPlan(plan);
    setModalOpen(true);
  }

  async function handleDonate(e: React.FormEvent) {
    e.preventDefault();
    const raw = customDonate || donateAmount;
    const cents = Math.round(parseFloat(raw) * 100);
    if (!cents || cents < 100) {
      toast({ title: "Minimum $1", variant: "destructive" });
      return;
    }
    setDonateLoading(true);
    try {
      const res = await fetch(`${BASE}/api/billing/donations/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: cents }),
      });
      const d = await res.json() as { url?: string; error?: string };
      if (d.url) window.location.href = d.url;
      else toast({ title: d.error ?? "Error", variant: "destructive" });
    } catch {
      toast({ title: "Network error", variant: "destructive" });
    } finally {
      setDonateLoading(false);
    }
  }

  const navLinkStyle: React.CSSProperties = {
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: 14,
    color: C.gray,
    textDecoration: "none",
    cursor: "pointer",
    transition: "color 0.2s",
  };

  return (
    <div
      style={{
        background: C.bg,
        color: "#e8eaf0",
        minHeight: "100vh",
        position: "relative",
        overflowX: "hidden",
      }}
    >
      <StarField />
      <GlowBlobs />

      {/* ═══════ HEADER ═══════ */}
      <header
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          height: 64,
          display: "flex",
          alignItems: "center",
          padding: "0 32px",
          justifyContent: "space-between",
          background: "rgba(10,10,20,0.85)",
          backdropFilter: "blur(12px)",
          borderBottom: `1px solid rgba(34,240,219,0.12)`,
          boxShadow: "0 1px 0 rgba(34,240,219,0.08)",
        }}
      >
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: "50%",
              border: `2px solid ${C.cyan}`,
              boxShadow: C.cyanGlow,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(34,240,219,0.06)",
              flexShrink: 0,
            }}
          >
            <span
              style={{
                fontFamily: "'Orbitron', sans-serif",
                fontSize: 13,
                fontWeight: 800,
                color: C.cyan,
                textShadow: C.cyanGlowSm,
              }}
            >
              SC
            </span>
          </div>
          <div>
            <div
              style={{
                fontFamily: "'Orbitron', sans-serif",
                fontSize: 15,
                fontWeight: 700,
                color: C.cyan,
                textShadow: C.cyanGlowSm,
                letterSpacing: "0.18em",
              }}
            >
              SUBSCRIPT
            </div>
            <div
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 9,
                color: "rgba(154,163,178,0.55)",
                letterSpacing: "0.12em",
                marginTop: -1,
              }}
            >
              SUBSCRIPTION OS
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ display: "flex", gap: 32 }} className="hidden md:flex">
          <a
            href="#features"
            style={navLinkStyle}
            onMouseOver={(e) => (e.currentTarget.style.color = "#fff")}
            onMouseOut={(e) => (e.currentTarget.style.color = C.gray)}
          >
            Features
          </a>
          <a
            href="#pricing"
            style={navLinkStyle}
            onMouseOver={(e) => (e.currentTarget.style.color = "#fff")}
            onMouseOut={(e) => (e.currentTarget.style.color = C.gray)}
          >
            Pricing
          </a>
        </nav>

        {/* Launch button */}
        <button
          onClick={() => setLocation("/sign-up")}
          style={{
            background: "transparent",
            border: `1px solid ${C.mag}`,
            borderRadius: 8,
            padding: "8px 20px",
            color: C.mag,
            fontFamily: "'Orbitron', sans-serif",
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.18em",
            cursor: "pointer",
            boxShadow: C.magGlowSm,
            textShadow: C.magGlowSm,
            transition: "box-shadow 0.2s",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.boxShadow = C.magGlow;
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.boxShadow = C.magGlowSm;
          }}
        >
          LAUNCH ✦
        </button>
      </header>

      {/* ═══════ HERO ═══════ */}
      <section
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "120px 24px 80px",
          position: "relative",
          zIndex: 1,
        }}
      >
        <PerspectiveGrid />

        {/* Eyebrow pill */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            border: `1px solid ${C.cyan}`,
            borderRadius: 100,
            padding: "6px 18px",
            background: "rgba(34,240,219,0.04)",
            boxShadow: `0 0 12px rgba(34,240,219,0.15)`,
            marginBottom: 40,
            position: "relative",
            zIndex: 1,
          }}
        >
          <span style={{ fontSize: 14 }}>⚡</span>
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 10,
              letterSpacing: "0.22em",
              color: C.cyan,
              textShadow: C.cyanGlowSm,
            }}
          >
            NEXT-GEN SUBSCRIPTION MANAGEMENT
          </span>
        </div>

        {/* Headline */}
        <h1
          style={{
            fontFamily: "'Orbitron', sans-serif",
            lineHeight: 1.0,
            marginBottom: 10,
            position: "relative",
            zIndex: 1,
          }}
        >
          <span
            style={{
              display: "block",
              fontSize: "clamp(40px, 8vw, 88px)",
              fontWeight: 900,
              color: C.cyan,
              textShadow: `0 0 10px ${C.cyan}, 0 0 30px rgba(34,240,219,0.5), 0 0 60px rgba(34,240,219,0.2)`,
              letterSpacing: "0.05em",
            }}
          >
            SUBSCRIPTIONS.
          </span>
          <span
            style={{
              display: "block",
              fontSize: "clamp(40px, 8vw, 88px)",
              fontWeight: 900,
              color: "#e8eaf0",
              letterSpacing: "0.05em",
              marginTop: 4,
            }}
          >
            SUPERCHARGED.
          </span>
        </h1>

        {/* Subheadline */}
        <p
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: "clamp(14px, 2vw, 18px)",
            color: C.gray,
            maxWidth: 600,
            lineHeight: 1.7,
            marginTop: 24,
            marginBottom: 44,
            position: "relative",
            zIndex: 1,
          }}
        >
          The only tool your reseller business needs to track customers, automate renewals,
          and scale revenue — from the future.
        </p>

        {/* CTA */}
        <button
          onClick={() => openModal("monthly")}
          style={{
            background: "transparent",
            border: `1px solid ${C.cyan}`,
            borderRadius: 8,
            padding: "14px 40px",
            color: C.cyan,
            fontFamily: "'Orbitron', sans-serif",
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: "0.18em",
            cursor: "pointer",
            boxShadow: `${C.cyanGlow}, inset 0 0 20px rgba(34,240,219,0.04)`,
            textShadow: C.cyanGlow,
            position: "relative",
            zIndex: 1,
            transition: "all 0.2s",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = "rgba(34,240,219,0.06)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = "transparent";
          }}
        >
          INITIATE ACCESS →
        </button>
      </section>

      {/* ═══════ STATS ═══════ */}
      <section
        style={{
          borderTop: `1px solid rgba(34,240,219,0.1)`,
          borderBottom: `1px solid rgba(34,240,219,0.1)`,
          padding: "48px 24px",
          position: "relative",
          zIndex: 1,
        }}
      >
        <div
          style={{
            maxWidth: 900,
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 32,
            textAlign: "center",
          }}
        >
          {[
            { icon: "🌌", value: "2,847", label: "Active Resellers" },
            { icon: "⚡", value: "$1.2M", label: "Managed Monthly" },
            { icon: "🎯", value: "99.9%", label: "Uptime" },
          ].map((s) => (
            <div key={s.label}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
              <div
                style={{
                  fontFamily: "'Orbitron', sans-serif",
                  fontSize: "clamp(28px, 4vw, 42px)",
                  fontWeight: 800,
                  color: C.cyan,
                  textShadow: C.cyanGlow,
                  letterSpacing: "0.04em",
                }}
              >
                {s.value}
              </div>
              <div
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 11,
                  letterSpacing: "0.18em",
                  color: C.gray,
                  textTransform: "uppercase",
                  marginTop: 4,
                }}
              >
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════ FEATURES ═══════ */}
      <section
        id="features"
        style={{ padding: "100px 24px", position: "relative", zIndex: 1 }}
      >
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <SectionLabel>// SYSTEM CAPABILITIES</SectionLabel>
            <h2
              style={{
                fontFamily: "'Chakra Petch', sans-serif",
                fontSize: "clamp(28px, 4vw, 44px)",
                fontWeight: 700,
                color: "#e8eaf0",
                marginBottom: 14,
                letterSpacing: "0.02em",
              }}
            >
              Built for resellers who{" "}
              <span
                style={{
                  color: C.cyan,
                  textShadow: C.cyanGlowSm,
                }}
              >
                mean business
              </span>
            </h2>
            <p
              style={{
                color: C.gray,
                fontSize: 16,
                fontFamily: "'Space Grotesk', sans-serif",
              }}
            >
              Everything you need to run a subscription empire, in one place.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: 20,
            }}
          >
            {FEATURE_CARDS.map((card) => (
              <div
                key={card.title}
                style={{
                  position: "relative",
                  background: "rgba(255,255,255,0.025)",
                  border: `1px solid rgba(255,255,255,0.07)`,
                  borderRadius: 12,
                  padding: "32px 28px 28px",
                  backdropFilter: "blur(8px)",
                  transition: "border-color 0.2s, box-shadow 0.2s",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.borderColor = `${card.iconColor}30`;
                  e.currentTarget.style.boxShadow = `0 0 20px ${card.iconColor}12`;
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <CornerBracket color={card.iconColor} />
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 10,
                    background: `${card.iconColor}15`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 22,
                    color: card.iconColor,
                    textShadow: `0 0 8px ${card.iconColor}`,
                    marginBottom: 18,
                    border: `1px solid ${card.iconColor}25`,
                  }}
                >
                  {card.icon}
                </div>
                <h3
                  style={{
                    fontFamily: "'Chakra Petch', sans-serif",
                    fontSize: 16,
                    fontWeight: 600,
                    color: "#e8eaf0",
                    marginBottom: 10,
                    letterSpacing: "0.02em",
                  }}
                >
                  {card.title}
                </h3>
                <p
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: 14,
                    color: C.gray,
                    lineHeight: 1.7,
                  }}
                >
                  {card.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ PRICING ═══════ */}
      <section
        id="pricing"
        style={{
          padding: "100px 24px",
          borderTop: `1px solid rgba(34,240,219,0.08)`,
          position: "relative",
          zIndex: 1,
        }}
      >
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <SectionLabel>// PRICING MATRIX</SectionLabel>
            <h2
              style={{
                fontFamily: "'Chakra Petch', sans-serif",
                fontSize: "clamp(28px, 4vw, 44px)",
                fontWeight: 700,
                color: "#e8eaf0",
                marginBottom: 14,
                letterSpacing: "0.02em",
              }}
            >
              One price. Everything included.
            </h2>
            <p style={{ color: C.gray, fontSize: 15, fontFamily: "'Space Grotesk', sans-serif" }}>
              No hidden fees. No per-seat charges. Cancel anytime.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 24,
            }}
          >
            {/* Monthly */}
            {(
              [
                {
                  name: "Monthly",
                  badge: null,
                  price: "$29",
                  period: "/ per month",
                  sub: "Billed monthly. Cancel anytime.",
                  features: [
                    "Unlimited subscribers",
                    "Customer signup link",
                    "Push notifications",
                    "CSV export",
                    "New signup inbox",
                  ],
                  plan: "monthly" as const,
                  borderColor: "rgba(34,240,219,0.2)",
                  glowColor: C.cyan,
                },
                {
                  name: "Annual",
                  badge: "BEST VALUE",
                  price: "$249",
                  period: "/ per year · save $99",
                  sub: "Billed once yearly. Best value.",
                  features: [
                    "Everything in Monthly",
                    "Priority support",
                    "Early access to features",
                    "Save $99 per year",
                  ],
                  plan: "annual" as const,
                  borderColor: "rgba(177,75,255,0.35)",
                  glowColor: C.mag,
                },
              ] as const
            ).map((p) => (
              <div
                key={p.name}
                style={{
                  position: "relative",
                  background: "rgba(255,255,255,0.025)",
                  border: `1px solid ${p.borderColor}`,
                  borderRadius: 14,
                  padding: "36px 32px",
                  boxShadow:
                    p.plan === "annual"
                      ? `0 0 30px rgba(177,75,255,0.12)`
                      : "none",
                  backdropFilter: "blur(8px)",
                }}
              >
                {p.badge && (
                  <div
                    style={{
                      position: "absolute",
                      top: -13,
                      left: "50%",
                      transform: "translateX(-50%)",
                      background: C.mag,
                      borderRadius: 100,
                      padding: "4px 14px",
                      fontFamily: "'Orbitron', sans-serif",
                      fontSize: 9,
                      fontWeight: 700,
                      letterSpacing: "0.2em",
                      color: "#fff",
                      boxShadow: C.magGlow,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {p.badge}
                  </div>
                )}

                <div
                  style={{
                    fontFamily: "'Chakra Petch', sans-serif",
                    fontSize: 13,
                    letterSpacing: "0.16em",
                    color: C.gray,
                    textTransform: "uppercase",
                    marginBottom: 18,
                  }}
                >
                  {p.name}
                </div>

                <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 6 }}>
                  <span
                    style={{
                      fontFamily: "'Orbitron', sans-serif",
                      fontSize: 48,
                      fontWeight: 800,
                      color: p.plan === "annual" ? C.mag : C.cyan,
                      textShadow: p.plan === "annual" ? C.magGlowSm : C.cyanGlowSm,
                      letterSpacing: "-0.02em",
                    }}
                  >
                    {p.price}
                  </span>
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 12,
                      color: C.gray,
                      letterSpacing: "0.04em",
                    }}
                  >
                    {p.period}
                  </span>
                </div>
                <p
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: 13,
                    color: "rgba(154,163,178,0.7)",
                    marginBottom: 28,
                  }}
                >
                  {p.sub}
                </p>

                <ul style={{ listStyle: "none", padding: 0, margin: 0, marginBottom: 32, display: "flex", flexDirection: "column", gap: 10 }}>
                  {p.features.map((f) => (
                    <li key={f} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span
                        style={{
                          color: p.plan === "annual" ? C.mag : C.cyan,
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize: 14,
                          textShadow: p.plan === "annual" ? C.magGlowSm : C.cyanGlowSm,
                          flexShrink: 0,
                        }}
                      >
                        ✓
                      </span>
                      <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 14, color: "rgba(232,234,240,0.8)" }}>
                        {f}
                      </span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => openModal(p.plan)}
                  style={{
                    width: "100%",
                    padding: "13px 0",
                    background: "transparent",
                    border: `1px solid ${p.plan === "annual" ? C.mag : C.cyan}`,
                    borderRadius: 7,
                    color: p.plan === "annual" ? C.mag : C.cyan,
                    fontFamily: "'Orbitron', sans-serif",
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: "0.18em",
                    cursor: "pointer",
                    boxShadow: p.plan === "annual" ? C.magGlowSm : C.cyanGlowSm,
                    textShadow: p.plan === "annual" ? C.magGlowSm : C.cyanGlowSm,
                    transition: "all 0.2s",
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background =
                      p.plan === "annual" ? "rgba(177,75,255,0.08)" : "rgba(34,240,219,0.06)";
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = "transparent";
                  }}
                >
                  GET STARTED
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ DONATIONS ═══════ */}
      <section
        style={{
          padding: "100px 24px",
          borderTop: `1px solid rgba(34,240,219,0.08)`,
          position: "relative",
          zIndex: 1,
        }}
      >
        <div style={{ maxWidth: 620, margin: "0 auto", textAlign: "center" }}>
          <SectionLabel>// SUPPORT THE PROJECT</SectionLabel>
          <h2
            style={{
              fontFamily: "'Chakra Petch', sans-serif",
              fontSize: "clamp(26px, 4vw, 38px)",
              fontWeight: 700,
              color: "#e8eaf0",
              marginBottom: 14,
            }}
          >
            Buy us a coffee
          </h2>
          <p
            style={{
              color: C.gray,
              fontSize: 15,
              lineHeight: 1.7,
              fontFamily: "'Space Grotesk', sans-serif",
              marginBottom: 40,
            }}
          >
            Like what we're building? Chip in any amount — no account, no sign-up.
            Straight to secure checkout.
          </p>

          <form onSubmit={handleDonate}>
            {/* Preset buttons */}
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginBottom: 16 }}>
              {["5", "15", "25", "50"].map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => { setDonateAmount(a); setCustomDonate(""); }}
                  style={{
                    padding: "8px 20px",
                    background:
                      donateAmount === a && !customDonate
                        ? "rgba(34,240,219,0.12)"
                        : "transparent",
                    border: `1px solid ${donateAmount === a && !customDonate ? C.cyan : "rgba(34,240,219,0.25)"}`,
                    borderRadius: 7,
                    color: donateAmount === a && !customDonate ? C.cyan : C.gray,
                    fontFamily: "'Orbitron', sans-serif",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    letterSpacing: "0.1em",
                    textShadow: donateAmount === a && !customDonate ? C.cyanGlowSm : "none",
                    boxShadow: donateAmount === a && !customDonate ? C.cyanGlowSm : "none",
                    transition: "all 0.2s",
                  }}
                >
                  ${a}
                </button>
              ))}
              {/* Custom */}
              <div
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    left: 12,
                    fontFamily: "'Orbitron', sans-serif",
                    fontSize: 12,
                    color: C.gray,
                  }}
                >
                  $
                </span>
                <input
                  type="number"
                  min="1"
                  placeholder="___"
                  value={customDonate}
                  onChange={(e) => { setCustomDonate(e.target.value); setDonateAmount(""); }}
                  style={{
                    width: 80,
                    padding: "8px 10px 8px 22px",
                    background: customDonate ? "rgba(34,240,219,0.08)" : "transparent",
                    border: `1px solid ${customDonate ? C.cyan : "rgba(34,240,219,0.25)"}`,
                    borderRadius: 7,
                    color: "#fff",
                    fontFamily: "'Orbitron', sans-serif",
                    fontSize: 12,
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={donateLoading}
              style={{
                marginTop: 8,
                padding: "13px 48px",
                background: "transparent",
                border: `1px solid ${C.cyan}`,
                borderRadius: 8,
                color: C.cyan,
                fontFamily: "'Orbitron', sans-serif",
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: "0.2em",
                cursor: donateLoading ? "not-allowed" : "pointer",
                boxShadow: C.cyanGlow,
                textShadow: C.cyanGlowSm,
                opacity: donateLoading ? 0.7 : 1,
                transition: "all 0.2s",
              }}
              onMouseOver={(e) => {
                if (!donateLoading) e.currentTarget.style.background = "rgba(34,240,219,0.06)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = "transparent";
              }}
            >
              {donateLoading ? "CONNECTING…" : "DONATE →"}
            </button>
          </form>
        </div>
      </section>

      {/* ═══════ FOOTER ═══════ */}
      <footer
        style={{
          borderTop: `1px solid rgba(34,240,219,0.1)`,
          padding: "28px 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          zIndex: 1,
        }}
      >
        <p
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 11,
            letterSpacing: "0.16em",
            color: "rgba(154,163,178,0.4)",
            textAlign: "center",
          }}
        >
          SUBSCRIPT — Built for subscription businesses everywhere.
        </p>
      </footer>

      {/* ═══════ SIGNUP MODAL ═══════ */}
      <SignupModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        plan={selectedPlan}
      />
    </div>
  );
}
