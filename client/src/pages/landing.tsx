import { Button } from "@/components/ui/button";
import { AppShell } from "@/components/layout/AppShell";
import { Sparkles } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <AppShell>
      <div className="max-w-md mx-auto p-4 min-h-screen flex flex-col justify-center">
        <div className="text-center space-y-6">
          {/* Hero Section */}
          <div className="constellation-bg h-32 w-32 mx-auto rounded-full flex items-center justify-center">
            <Sparkles className="w-16 h-16 text-primary neon-glow" />
          </div>
          
          <div>
            <h1 className="text-3xl font-serif font-bold text-foreground mb-4">
              Welcome to Curser.app ✨
            </h1>
            <p className="text-lg text-muted-foreground mb-6">
              Connect with verified ritual practitioners for authentic mystical experiences
            </p>
          </div>

          {/* Features */}
          <div className="space-y-4 text-left">
            <div className="bg-card rounded-xl p-4 border border-border">
              <h3 className="font-serif font-semibold mb-2">🔮 Verified Practitioners</h3>
              <p className="text-sm text-muted-foreground">
                All practitioners undergo lineage verification and identity checks
              </p>
            </div>
            
            <div className="bg-card rounded-xl p-4 border border-border">
              <h3 className="font-serif font-semibold mb-2">🛡️ Secure Escrow</h3>
              <p className="text-sm text-muted-foreground">
                Payments held safely until ritual completion with evidence
              </p>
            </div>
            
            <div className="bg-card rounded-xl p-4 border border-border">
              <h3 className="font-serif font-semibold mb-2">📸 Evidence Tracking</h3>
              <p className="text-sm text-muted-foreground">
                Photo verification with timestamps and nonce validation
              </p>
            </div>
          </div>

          {/* CTA */}
          <Button 
            size="lg"
            className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground py-4 rounded-lg font-medium neon-glow hover:opacity-90 transition-opacity"
            onClick={handleLogin}
            data-testid="button-login"
          >
            Begin Your Mystical Journey
          </Button>

          {/* Disclaimer */}
          <div className="text-xs text-muted-foreground">
            <p>
              Curser verifies practitioner authenticity and process adherence, not metaphysical results. 
              All work is for spiritual/personal development purposes.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
