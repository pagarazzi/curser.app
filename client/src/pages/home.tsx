import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { AppShell } from "@/components/layout/AppShell";
import { BottomNav } from "@/components/layout/BottomNav";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Heart, Shield, Leaf, Eye, Coins, Moon, Flower2 } from "lucide-react";
import characterImage from "@assets/100_dfdf593d-bc73-4bb5-8d23-9181d510f628_480x480-removebg-preview_1758410102673.png";
import { useToast } from "@/hooks/use-toast";

const spellIcons = {
  'Love & Relationships': Heart,
  'Protection Ritual': Shield, 
  'Healing & Cleansing': Leaf,
  'Divination & Insight': Eye,
  'Prosperity & Abundance': Coins,
  'Ancestral Work': Moon,
  'Seasonal Celebrations': Flower2,
};

export default function Home() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [selectedSpell, setSelectedSpell] = useState<string | null>(null);

  const { data: ritualTypes = [] } = useQuery({
    queryKey: ["/api/ritual-types"],
  }) as { data: any[] };

  const { data: userProgress = [] } = useQuery({
    queryKey: ["/api/client-progress"],
    enabled: !!user,
  }) as { data: any };

  // Check if user needs onboarding
  useEffect(() => {
    if (user && !(user as any).firstName) {
      setLocation("/onboarding");
    }
  }, [user, setLocation]);

  const handleSpellClick = (spellType: string) => {
    // Set selected state to bring button to front
    setSelectedSpell(spellType);
    
    // Navigate after a brief delay to show selection effect
    setTimeout(() => {
      const ritualType = ritualTypes.find(rt => rt.name === spellType);
      if (ritualType) {
        setLocation(`/matches?ritual=${ritualType.id}`);
      } else {
        setLocation("/matches");
      }
    }, 150);
  };

  // Calculate progress for each spell type (mock data for now)
  const getSpellProgress = (spellName: string) => {
    const progressData = {
      'Love & Relationships': 60,
      'Protection Ritual': 80,
      'Healing & Cleansing': 40,
      'Divination & Insight': 70,
      'Prosperity & Abundance': 30,
      'Ancestral Work': 50,
      'Seasonal Celebrations': 20,
    };
    return progressData[spellName as keyof typeof progressData] || 0;
  };

  // Position spells semantically around the person with more spread
  const getSpellPosition = (spellName: string) => {
    const positions = {
      'Love & Relationships': { top: '50%', left: '5%' }, // Near heart - moved further left
      'Healing & Cleansing': { top: '60%', left: '90%' }, // Near body center - moved further right
      'Divination & Insight': { top: '15%', left: '50%' }, // Near head - moved higher
      'Protection Ritual': { top: '5%', left: '80%' }, // Outside aura - moved higher and right
      'Prosperity & Abundance': { top: '85%', left: '15%' }, // Lower area - moved lower and left
      'Ancestral Work': { top: '90%', left: '70%' }, // Ground connection - moved lower
      'Seasonal Celebrations': { top: '30%', left: '95%' }, // Side energy - moved further right
    };
    return positions[spellName as keyof typeof positions] || { top: '50%', left: '50%' };
  };

  return (
    <AppShell>
      <div className="max-w-md mx-auto p-4 space-y-6 pb-24">
        {/* Welcome Header */}
        <div className="text-center space-y-2 pt-4">
          <h2 className="text-xl font-serif font-bold text-foreground">
            Your Mystical Path ✨
          </h2>
          <p className="text-sm text-muted-foreground">
            {(user as any)?.firstName ? `Welcome back, ${(user as any).firstName}` : "Choose your spiritual journey"}
          </p>
        </div>

        {/* Character with Aura and Spells */}
        <div className="relative mx-auto w-80 h-80 flex items-center justify-center">
          {/* Outer Aura - 10px margin from inner aura */}
          <div className="absolute inset-[76px] rounded-full bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 animate-pulse"></div>
          
          {/* Inner Aura - 10px margin from character */}
          <div className="absolute inset-[86px] rounded-full bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 neon-glow"></div>

          {/* Character */}
          <div className="relative z-10">
            {/* Character Aura Ring */}
            <div className="absolute inset-0 w-48 h-48 rounded-full bg-gradient-to-r from-primary/30 via-accent/30 to-primary/30 animate-pulse transform -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2"></div>
            
            <img 
              src={characterImage} 
              alt="Mystical Character" 
              className="w-40 h-40 object-contain drop-shadow-2xl relative z-10" 
            />
          </div>

          {/* Spell Options Positioned Semantically */}
          {ritualTypes.map((ritual: any) => {
            const IconComponent = spellIcons[ritual.name as keyof typeof spellIcons] || Sparkles;
            const position = getSpellPosition(ritual.name);
            const progress = getSpellProgress(ritual.name);
            const isSelected = selectedSpell === ritual.name;

            return (
              <div
                key={ritual.name}
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
                  isSelected ? 'z-50 scale-110' : 'z-10 hover:z-40'
                }`}
                style={position}
              >
                <Card 
                  className={`w-24 h-32 cursor-pointer hover:scale-105 hover:shadow-lg transition-all duration-300 border-primary/30 bg-card/90 backdrop-blur-sm ${
                    isSelected ? 'ring-2 ring-primary/50 shadow-2xl bg-card border-primary/60' : ''
                  }`}
                  onClick={() => handleSpellClick(ritual.name)}
                >
                  <CardContent className="p-2 flex flex-col items-center justify-center h-full">
                    <IconComponent className="w-4 h-4 text-primary mb-1" />
                    <div className="text-lg mb-1">
                      {ritual.emoji}
                    </div>
                    <div className="text-xs font-medium text-center leading-tight px-1">
                      {ritual.name}
                    </div>
                    {/* Progress Ring */}
                    <div className="absolute -inset-0.5 rounded-lg">
                      <svg className="w-full h-full" viewBox="0 0 100 100">
                        <circle
                          cx="50"
                          cy="50"
                          r="48"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          className="text-muted opacity-20"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="48"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeDasharray={`${progress * 3.02} 301.6`}
                          strokeLinecap="round"
                          className="text-primary transform -rotate-90 origin-center transition-all duration-500"
                        />
                      </svg>
                    </div>
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>

        {/* Spell Progress Overview */}
        <Card className="bg-card/50 backdrop-blur-sm border-primary/20">
          <CardContent className="p-4">
            <h3 className="font-serif font-semibold mb-3 text-center">Your Spiritual Progress</h3>
            <div className="space-y-3">
              {ritualTypes.slice(0, 3).map((ritual: any) => {
                const progress = getSpellProgress(ritual.name);
                return (
                  <div 
                    key={ritual.name} 
                    className="space-y-1 cursor-pointer hover:bg-muted/20 p-2 rounded-md transition-all duration-200"
                    onClick={() => {
                      toast({
                        title: "🔮 Mystical Alert",
                        description: "somebody cursed you 15 min ago, book 2x protection spells now at 15% off",
                        variant: "destructive",
                      });
                    }}
                    data-testid={`progress-${ritual.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <div className="flex justify-between text-sm">
                      <span className="flex items-center space-x-2">
                        <span>{ritual.emoji}</span>
                        <span>{ritual.name}</span>
                      </span>
                      <span className="text-primary font-medium">{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                  </div>
                );
              })}
            </div>
            <Button 
              variant="ghost" 
              className="w-full mt-3 text-primary" 
              onClick={() => setLocation("/action-tracker")}
              data-testid="button-view-all-progress"
            >
              View All Progress →
            </Button>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-3 gap-3">
          <Button
            variant="outline"
            className="h-16 flex flex-col items-center justify-center space-y-1 border-primary/30"
            onClick={() => setLocation("/matches")}
            data-testid="button-find-practitioners"
          >
            <span className="text-lg">🔮</span>
            <span className="text-xs">Find Practitioners</span>
          </Button>

          <Button
            variant="outline"
            className="h-16 flex flex-col items-center justify-center space-y-1 border-primary/30"
            onClick={() => setLocation("/evidence-feed")}
            data-testid="button-evidence"
          >
            <span className="text-lg">📸</span>
            <span className="text-xs">View Evidence</span>
          </Button>

          <Button
            variant="outline"
            className="h-16 flex flex-col items-center justify-center space-y-1 border-primary/30"
            onClick={() => setLocation("/matches")}
            data-testid="button-further-spells"
          >
            <span className="text-lg">✨</span>
            <span className="text-xs">Further Spells</span>
          </Button>
        </div>
      </div>

      <BottomNav />
    </AppShell>
  );
}