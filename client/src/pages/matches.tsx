import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { BottomNav } from "@/components/layout/BottomNav";
import { PractitionerCard } from "@/components/features/PractitionerCard";
import { Button } from "@/components/ui/button";
import { Filter } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Matches() {
  const { toast } = useToast();

  const { data: practitioners = [], isLoading } = useQuery({
    queryKey: ["/api/practitioners"],
  }) as { data: any[], isLoading: boolean };

  const handleViewProfile = (practitionerId: string) => {
    toast({
      title: "Coming Soon",
      description: "Practitioner profiles will be available soon!",
    });
  };

  const handleRequestProposal = (practitionerId: string) => {
    toast({
      title: "Proposal Requested",
      description: "Your proposal request has been sent to the practitioner!",
    });
  };

  if (isLoading) {
    return (
      <AppShell>
        <div className="max-w-md mx-auto p-4 space-y-6 pb-24">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif font-bold">Your Mystical Matches 🔮</h2>
          </div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-card rounded-xl p-4 border border-border animate-pulse">
                <div className="flex items-start space-x-3">
                  <div className="w-16 h-16 bg-muted rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                    <div className="h-3 bg-muted rounded w-1/3"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <BottomNav />
      </AppShell>
    );
  }

  if (practitioners.length === 0) {
    return (
      <AppShell>
        <div className="max-w-md mx-auto p-4 space-y-6 pb-24">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif font-bold">Your Mystical Matches 🔮</h2>
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <Filter className="w-4 h-4" />
              <span>Filters</span>
            </div>
          </div>

          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔮</div>
            <h3 className="text-lg font-serif font-semibold mb-2">No practitioners available</h3>
            <p className="text-muted-foreground text-sm mb-6">
              We're still building our network of verified practitioners. Check back soon!
            </p>
            <Button variant="outline" onClick={() => window.location.reload()}>
              Refresh
            </Button>
          </div>
        </div>
        <BottomNav />
      </AppShell>
    );
  }

  // Sort practitioners with highest rated first
  const sortedPractitioners = [...practitioners].sort((a, b) => 
    Number(b.rating) - Number(a.rating)
  );

  return (
    <AppShell>
      <div className="max-w-md mx-auto p-4 space-y-6 pb-24">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-serif font-bold">Your Mystical Matches 🔮</h2>
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Filter className="w-4 h-4" />
            <span>Filters</span>
          </div>
        </div>

        <div className="space-y-4">
          {sortedPractitioners.map((practitioner, index) => (
            <PractitionerCard
              key={practitioner.id}
              practitioner={practitioner}
              isTopMatch={index === 0}
              onViewProfile={handleViewProfile}
              onRequestProposal={handleRequestProposal}
            />
          ))}
        </div>
      </div>

      <BottomNav />
    </AppShell>
  );
}
