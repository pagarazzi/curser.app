import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { AppShell } from "@/components/layout/AppShell";
import { BottomNav } from "@/components/layout/BottomNav";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

export default function Home() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  // Check if user needs onboarding
  useEffect(() => {
    // This would typically check if user has completed onboarding
    // For now, redirect new users to onboarding
    if (user && !user.firstName) {
      setLocation("/onboarding");
    }
  }, [user, setLocation]);

  const handleStartJourney = () => {
    setLocation("/onboarding");
  };

  const handleFindPractitioners = () => {
    setLocation("/matches");
  };

  return (
    <AppShell>
      <div className="max-w-md mx-auto p-4 space-y-6 pb-24">
        {/* Welcome Header */}
        <div className="text-center space-y-4 pt-8">
          <div className="constellation-bg h-32 w-32 mx-auto rounded-full flex items-center justify-center">
            <Sparkles className="w-16 h-16 text-primary neon-glow" />
          </div>
          <div>
            <h2 className="text-2xl font-serif font-bold text-foreground">
              Welcome back{user?.firstName ? `, ${user.firstName}` : ""} ✨
            </h2>
            <p className="text-muted-foreground mt-2">
              Ready to connect with mystical practitioners?
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-4">
          <Button
            className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground py-4 rounded-lg font-medium neon-glow hover:opacity-90 transition-opacity"
            onClick={handleStartJourney}
            data-testid="button-start-journey"
          >
            🌙 Start Your Mystical Journey
          </Button>

          <Button
            variant="secondary"
            className="w-full py-4 rounded-lg font-medium"
            onClick={handleFindPractitioners}
            data-testid="button-find-practitioners"
          >
            🔮 Find Practitioners
          </Button>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-2 gap-4">
          <Button
            variant="outline"
            className="h-24 flex flex-col items-center justify-center space-y-2"
            onClick={() => setLocation("/action-tracker")}
            data-testid="button-progress"
          >
            <span className="text-2xl">⭐</span>
            <span className="text-sm">Track Progress</span>
          </Button>

          <Button
            variant="outline"
            className="h-24 flex flex-col items-center justify-center space-y-2"
            onClick={() => setLocation("/evidence-feed")}
            data-testid="button-evidence"
          >
            <span className="text-2xl">📸</span>
            <span className="text-sm">View Evidence</span>
          </Button>

          <Button
            variant="outline"
            className="h-24 flex flex-col items-center justify-center space-y-2"
            onClick={() => setLocation("/practitioner-dashboard")}
            data-testid="button-practitioner"
          >
            <span className="text-2xl">🔥</span>
            <span className="text-sm">Practitioner</span>
          </Button>

          <Button
            variant="outline"
            className="h-24 flex flex-col items-center justify-center space-y-2"
            onClick={() => setLocation("/trust-safety")}
            data-testid="button-safety"
          >
            <span className="text-2xl">🛡️</span>
            <span className="text-sm">Trust & Safety</span>
          </Button>
        </div>

        {/* Recent Activity */}
        <div className="bg-card rounded-xl p-4 border border-border">
          <h3 className="font-serif font-semibold mb-4">Recent Activity</h3>
          <div className="text-center text-muted-foreground py-8">
            <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No recent activity</p>
            <p className="text-xs">Start your first ritual to see activity here</p>
          </div>
        </div>
      </div>

      <BottomNav />
    </AppShell>
  );
}
