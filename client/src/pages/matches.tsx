import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { AppShell } from "@/components/layout/AppShell";
import { BottomNav } from "@/components/layout/BottomNav";
import { PractitionerCard } from "@/components/features/PractitionerCard";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Filter } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Matches() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [selectedRitualTypeId, setSelectedRitualTypeId] = useState<string>("");

  const { data: practitioners = [], isLoading } = useQuery({
    queryKey: ["/api/practitioners"],
  }) as { data: any[], isLoading: boolean };
  
  const { data: ritualTypes = [] } = useQuery({
    queryKey: ["/api/ritual-types"],
  }) as { data: any[] };

  const handleViewProfile = (practitionerId: string) => {
    toast({
      title: "Coming Soon",
      description: "Practitioner profiles will be available soon!",
    });
  };

  const handleBook = (practitionerId: string) => {
    if (!selectedRitualTypeId) {
      toast({
        title: "Please select a ritual type",
        description: "Choose the type of ritual you'd like to book before proceeding.",
        variant: "destructive",
      });
      return;
    }
    setLocation(`/booking?practitioner=${practitionerId}&ritual=${selectedRitualTypeId}`);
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

        {/* Ritual Type Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <span>✨</span>
              <span>Select Your Ritual Type</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedRitualTypeId} onValueChange={setSelectedRitualTypeId}>
              <SelectTrigger data-testid="select-ritual-type">
                <SelectValue placeholder="Choose the type of ritual you need" />
              </SelectTrigger>
              <SelectContent>
                {ritualTypes.map((ritual) => (
                  <SelectItem key={ritual.id} value={ritual.id}>
                    <div className="flex items-center space-x-2">
                      <span>{ritual.emoji}</span>
                      <span>{ritual.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedRitualTypeId && (
              <div className="mt-2 p-2 bg-muted rounded-md">
                <p className="text-sm text-muted-foreground">
                  {ritualTypes.find(rt => rt.id === selectedRitualTypeId)?.description}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          {sortedPractitioners.map((practitioner, index) => (
            <PractitionerCard
              key={practitioner.id}
              practitioner={practitioner}
              isTopMatch={index === 0}
              onViewProfile={handleViewProfile}
              onBook={handleBook}
            />
          ))}
        </div>
      </div>

      <BottomNav />
    </AppShell>
  );
}
