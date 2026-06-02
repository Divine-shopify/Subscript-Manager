import { Switch, Route, Router as WouterRouter, useLocation, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ClerkProvider, SignIn, SignUp, Show } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing";
import DashboardLayout from "@/pages/dashboard/layout";
import DashboardHome from "@/pages/dashboard/home";
import SubscribersPage from "@/pages/dashboard/subscribers";
import NewSubscriberPage from "@/pages/dashboard/subscribers/new";
import EditSubscriberPage from "@/pages/dashboard/subscribers/edit";
import AnalyticsPage from "@/pages/dashboard/analytics";
import SettingsPage from "@/pages/dashboard/settings";
import PublicSignupPage from "@/pages/public-signup";
import BillingSuccessPage from "@/pages/billing-success";

const queryClient = new QueryClient();

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL as string;
const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  variables: {
    colorPrimary: "hsl(180 100% 50%)",
    colorForeground: "hsl(0 0% 98%)",
    colorMutedForeground: "hsl(240 5% 65%)",
    colorBackground: "hsl(240 10% 4%)",
    colorInput: "hsl(240 10% 16%)",
    colorInputForeground: "hsl(0 0% 98%)",
    colorDanger: "hsl(0 84% 60%)",
    colorNeutral: "hsl(240 10% 12%)",
    borderRadius: "0.25rem",
    fontFamily: "'Space Grotesk', sans-serif",
  },
  elements: {
    card: "bg-card border border-border shadow-none",
    headerTitle: "text-foreground font-bold tracking-widest uppercase font-mono",
    headerSubtitle: "text-muted-foreground",
    socialButtonsBlockButton: "border border-border bg-card hover:bg-accent text-foreground",
    formFieldLabel: "text-foreground text-xs tracking-wider uppercase",
    formFieldInput: "bg-input border-border text-foreground placeholder:text-muted-foreground",
    formButtonPrimary: "bg-primary text-primary-foreground hover:opacity-90 tracking-widest uppercase font-mono",
    footerActionLink: "text-primary hover:text-primary/80",
    footerActionText: "text-muted-foreground",
    dividerText: "text-muted-foreground",
  },
};

function HomeRedirect() {
  return (
    <>
      <Show when="signed-in"><Redirect to="/dashboard" /></Show>
      <Show when="signed-out"><LandingPage /></Show>
    </>
  );
}

function AuthGuard({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Show when="signed-in">{children}</Show>
      <Show when="signed-out"><Redirect to="/sign-in" /></Show>
    </>
  );
}

function SignInPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="relative z-10">
        <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full scale-150 pointer-events-none" />
        <SignIn routing="path" path={`${basePath}/sign-in`} />
      </div>
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="relative z-10">
        <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full scale-150 pointer-events-none" />
        <SignUp routing="path" path={`${basePath}/sign-up`} />
      </div>
    </div>
  );
}

function AppRouter() {
  const [, setLocation] = useLocation();
  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      routerPush={(to) => {
        const stripped = basePath && to.startsWith(basePath) ? to.slice(basePath.length) || "/" : to;
        setLocation(stripped);
      }}
      routerReplace={(to) => {
        const stripped = basePath && to.startsWith(basePath) ? to.slice(basePath.length) || "/" : to;
        setLocation(stripped);
      }}
      afterSignOutUrl={basePath || "/"}
      appearance={clerkAppearance}
    >
      <Switch>
        <Route path="/" component={HomeRedirect} />
        <Route path="/sign-in/*?" component={SignInPage} />
        <Route path="/sign-up/*?" component={SignUpPage} />
        <Route path="/r/:token" component={PublicSignupPage} />
        <Route path="/billing/success" component={BillingSuccessPage} />
        <Route path="/dashboard">
          {() => (
            <AuthGuard>
              <DashboardLayout><DashboardHome /></DashboardLayout>
            </AuthGuard>
          )}
        </Route>
        <Route path="/dashboard/subscribers/new">
          {() => (
            <AuthGuard>
              <DashboardLayout><NewSubscriberPage /></DashboardLayout>
            </AuthGuard>
          )}
        </Route>
        <Route path="/dashboard/subscribers/:id">
          {(params) => (
            <AuthGuard>
              <DashboardLayout><EditSubscriberPage id={Number(params.id)} /></DashboardLayout>
            </AuthGuard>
          )}
        </Route>
        <Route path="/dashboard/subscribers">
          {() => (
            <AuthGuard>
              <DashboardLayout><SubscribersPage /></DashboardLayout>
            </AuthGuard>
          )}
        </Route>
        <Route path="/dashboard/analytics">
          {() => (
            <AuthGuard>
              <DashboardLayout><AnalyticsPage /></DashboardLayout>
            </AuthGuard>
          )}
        </Route>
        <Route path="/dashboard/settings">
          {() => (
            <AuthGuard>
              <DashboardLayout><SettingsPage /></DashboardLayout>
            </AuthGuard>
          )}
        </Route>
        <Route component={NotFound} />
      </Switch>
    </ClerkProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={basePath}>
          <AppRouter />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
