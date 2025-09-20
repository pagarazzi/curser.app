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
    // Navigate to matches filtered by this ritual type
    setLocation("/matches");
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
          
          {/* Inner Aura */}
          <div className="absolute inset-4 rounded-full bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 neon-glow"></div>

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
              
              {/* Person silhouette - proper human outline */}
              <path
                d="M40 10 C45 10, 48 13, 48 18 C48 23, 45 26, 40 26 C35 26, 32 23, 32 18 C32 13, 35 10, 40 10 Z
                   M40 26 C42 26, 44 27, 44 28 L44 35 C46 36, 48 38, 48 42 L48 55 C48 58, 46 60, 44 60 L44 75 C44 78, 42 80, 40 80 C38 80, 36 78, 36 75 L36 60 C34 60, 32 58, 32 55 L32 42 C32 38, 34 36, 36 35 L36 28 C36 27, 38 26, 40 26 Z
                   M32 38 C30 36, 28 36, 26 38 C24 40, 24 42, 26 44 C28 46, 30 46, 32 44 Z
                   M48 38 C50 36, 52 36, 54 38 C56 40, 56 42, 54 44 C52 46, 50 46, 48 44 Z
                   M36 80 C34 82, 32 85, 32 90 L32 105 C32 108, 34 110, 36 110 C38 110, 40 108, 40 105 L40 82 Z
                   M44 80 C46 82, 48 85, 48 90 L48 105 C48 108, 46 110, 44 110 C42 110, 40 108, 40 105 L40 82 Z"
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
                  className="w-20 h-20 cursor-pointer hover:scale-105 transition-all duration-300 border-primary/30 bg-card/90 backdrop-blur-sm"
                  onClick={() => handleSpellClick(ritual.name)}
                >
                  <CardContent className="p-2 flex flex-col items-center justify-center h-full">
                    <IconComponent className="w-5 h-5 text-primary mb-1" />
                    <div className="text-xs font-medium text-center leading-tight">
                      {ritual.emoji}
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
                  <div key={ritual.name} className="space-y-1">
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
        <div className="grid grid-cols-2 gap-3">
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
        </div>
      </div>

      <BottomNav />
    </AppShell>
  );
}