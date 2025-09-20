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
    // Find the ritual type ID and navigate to matches with it pre-selected
    const ritualType = ritualTypes.find(rt => rt.name === spellType);
    if (ritualType) {
      setLocation(`/matches?ritual=${ritualType.id}`);
    } else {
      setLocation("/matches");
    }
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

  // Position spells semantically around the person
  const getSpellPosition = (spellName: string) => {
    const positions = {
      'Love & Relationships': { top: '45%', left: '15%' }, // Near heart
      'Healing & Cleansing': { top: '55%', left: '80%' }, // Near body center
      'Divination & Insight': { top: '20%', left: '50%' }, // Near head
      'Protection Ritual': { top: '10%', left: '75%' }, // Outside aura
      'Prosperity & Abundance': { top: '75%', left: '20%' }, // Lower area
      'Ancestral Work': { top: '80%', left: '65%' }, // Ground connection
      'Seasonal Celebrations': { top: '35%', left: '85%' }, // Side energy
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

        {/* Person Silhouette with Aura and Spells */}
        <div className="relative mx-auto w-80 h-80 flex items-center justify-center">
          {/* Outer Aura */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 animate-pulse"></div>
          
          {/* Inner Aura - with margin from person */}
          <div className="absolute inset-8 rounded-full bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 neon-glow"></div>

          {/* Person Silhouette */}
          <div className="relative z-10">
            <svg width="80" height="120" viewBox="0 0 80 120" className="drop-shadow-2xl">
              {/* Aura glow behind silhouette */}
              <defs>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                  <feMerge> 
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
                <linearGradient id="auraGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" style={{stopColor: 'hsl(270, 90%, 70%)', stopOpacity: 0.4}} />
                  <stop offset="50%" style={{stopColor: 'hsl(174, 84%, 50%)', stopOpacity: 0.6}} />
                  <stop offset="100%" style={{stopColor: 'hsl(270, 90%, 70%)', stopOpacity: 0.4}} />
                </linearGradient>
              </defs>
              
              {/* Outer aura */}
              <path
                d="M40 5 C50 5, 55 15, 55 25 C58 30, 60 35, 58 45 C60 50, 58 55, 55 65 C58 75, 55 85, 50 95 C45 105, 42 115, 40 115 C38 115, 35 105, 30 95 C25 85, 22 75, 25 65 C22 55, 20 50, 22 45 C20 35, 22 30, 25 25 C25 15, 30 5, 40 5 Z"
                fill="url(#auraGradient)"
                filter="url(#glow)"
                className="animate-pulse"
              />
              
              {/* Person silhouette - wider human outline */}
              <path
                d="M40 10 C47 10, 52 13, 52 18 C52 23, 47 26, 40 26 C33 26, 28 23, 28 18 C28 13, 33 10, 40 10 Z
                   M40 26 C43 26, 46 27, 46 28 L46 35 C50 36, 54 38, 54 42 L54 55 C54 58, 50 60, 46 60 L46 75 C46 78, 43 80, 40 80 C37 80, 34 78, 34 75 L34 60 C30 60, 26 58, 26 55 L26 42 C26 38, 30 36, 34 35 L34 28 C34 27, 37 26, 40 26 Z
                   M26 38 C22 36, 18 36, 16 38 C14 40, 14 42, 16 44 C18 46, 22 46, 26 44 Z
                   M54 38 C58 36, 62 36, 64 38 C66 40, 66 42, 64 44 C62 46, 58 46, 54 44 Z
                   M34 80 C30 82, 26 85, 26 90 L26 105 C26 108, 30 110, 34 110 C38 110, 40 108, 40 105 L40 82 Z
                   M46 80 C50 82, 54 85, 54 90 L54 105 C54 108, 50 110, 46 110 C42 110, 40 108, 40 105 L40 82 Z"
                fill="hsl(270, 25%, 8%)"
                className="dark:fill-white"
              />
            </svg>
          </div>

          {/* Spell Options Positioned Semantically */}
          {ritualTypes.map((ritual: any) => {
            const IconComponent = spellIcons[ritual.name as keyof typeof spellIcons] || Sparkles;
            const position = getSpellPosition(ritual.name);
            const progress = getSpellProgress(ritual.name);

            return (
              <div
                key={ritual.name}
                className="absolute transform -translate-x-1/2 -translate-y-1/2"
                style={position}
              >
                <Card 
                  className="w-24 h-32 cursor-pointer hover:scale-105 transition-all duration-300 border-primary/30 bg-card/90 backdrop-blur-sm"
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
                    <div className="text-[10px] text-muted-foreground text-center mt-1 px-1 leading-tight">
                      {ritual.description.split(' ').slice(0, 3).join(' ')}...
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