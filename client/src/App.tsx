import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ui/theme-provider";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Onboarding from "@/pages/onboarding";
import Matches from "@/pages/matches";
import PractitionerDashboard from "@/pages/practitioner-dashboard";
import EvidenceFeed from "@/pages/evidence-feed";
import ActionTracker from "@/pages/action-tracker";
import TrustSafety from "@/pages/trust-safety";
import Checkout from "@/pages/checkout";
import Booking from "@/pages/booking";
import Profile from "@/pages/profile";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"/>
      </div>
    );
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/onboarding" component={Onboarding} />
          <Route path="/matches" component={Matches} />
          <Route path="/practitioner-dashboard" component={PractitionerDashboard} />
          <Route path="/evidence-feed" component={EvidenceFeed} />
          <Route path="/action-tracker" component={ActionTracker} />
          <Route path="/trust-safety" component={TrustSafety} />
          <Route path="/checkout" component={Checkout} />
          <Route path="/booking" component={Booking} />
          <Route path="/profile" component={Profile} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
