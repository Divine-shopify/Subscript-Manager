import { useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export default function BillingSuccessPage() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="text-center max-w-md relative z-10">
        <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full scale-150 pointer-events-none" />
        <div className="relative">
          <div className="text-6xl font-mono text-primary mb-6">◈</div>
          <h1 className="text-3xl font-bold font-mono tracking-wide mb-3">Payment successful!</h1>
          <p className="text-muted-foreground mb-8">
            Welcome to Subscript. Your subscription is now active. Start managing your subscribers right away.
          </p>
          <Button onClick={() => setLocation("/dashboard")} size="lg" className="font-mono tracking-widest uppercase">
            Go to Dashboard →
          </Button>
        </div>
      </div>
    </div>
  );
}
