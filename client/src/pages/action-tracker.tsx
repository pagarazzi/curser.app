import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { BottomNav } from "@/components/layout/BottomNav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ActionCard } from "@/components/features/ActionCard";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { 
  Star, 
  Trophy, 
  Flame, 
  Crown,
  Calendar,
  Target,
  Zap,
  X
} from "lucide-react";

export default function ActionTracker() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [showNotification, setShowNotification] = useState(true);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: progress, isLoading: progressLoading } = useQuery({
    queryKey: ["/api/client-progress"],
    enabled: isAuthenticated,
    retry: false,
  });

  const { data: actions = [], isLoading: actionsLoading } = useQuery({
    queryKey: ["/api/client-actions/my"], // This would need to be implemented
    enabled: isAuthenticated,
    retry: false,
  });

  const completeActionMutation = useMutation({
    mutationFn: async (actionId: string) => {
      const response = await apiRequest("PUT", `/api/client-actions/${actionId}/complete`);
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/client-actions/my"] });
      queryClient.invalidateQueries({ queryKey: ["/api/client-progress"] });
      toast({
        title: "Action Completed! ✨",
        description: `You earned ${data.xpReward} XP!`,
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleCompleteAction = (actionId: string) => {
    completeActionMutation.mutate(actionId);
  };

  if (authLoading || progressLoading) {
    return (
      <AppShell>
        <div className="max-w-md mx-auto p-4 space-y-6 pb-24">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-3/4"></div>
            <div className="h-20 bg-muted rounded"></div>
            <div className="h-32 bg-muted rounded"></div>
          </div>
        </div>
        <BottomNav />
      </AppShell>
    );
  }

  const totalXp = progress?.totalXp || 0;
  const level = progress?.level || 1;
  const streak = progress?.streak || 0;
  const badges = progress?.badges || [];
  
  // Calculate XP for current level
  const currentLevelXp = (level - 1) * 1000;
  const nextLevelXp = level * 1000;
  const levelProgress = totalXp - currentLevelXp;
  const levelProgressPercentage = (levelProgress / 1000) * 100;
  const xpUntilNext = nextLevelXp - totalXp;

  // Mock actions for demonstration (in real app, these would come from API)
  const mockActions = [
    {
      id: "1",
      title: "Light protection candle",
      description: "Light your white candle with intention",
      completed: true,
      xpReward: 50,
      completedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
    },
    {
      id: "2", 
      title: "Recite protection chant (3x)",
      description: "Speak the protection words with focus",
      completed: false,
      xpReward: 75,
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 2).toISOString(), // 2 hours from now
    },
    {
      id: "3",
      title: "Cleanse ritual space",
      description: "Purify your sacred space",
      completed: false,
      xpReward: 30,
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(), // Tomorrow
    },
  ];

  const todayActions = mockActions.filter(action => {
    if (action.completed || !action.dueDate) return action.completed;
    return new Date(action.dueDate).toDateString() === new Date().toDateString();
  });

  const completedToday = todayActions.filter(a => a.completed).length;
  const completedStreak = [true, true, false, false, false]; // Mock 7-day streak

  return (
    <AppShell>
      {/* Curse Notification */}
      {showNotification && (
        <div className="fixed top-0 left-0 right-0 z-50 animate-in slide-in-from-top duration-500" data-testid="banner-curse-notification">
          <div className="mx-auto max-w-md p-4">
            <div className="bg-destructive/90 backdrop-blur-sm text-destructive-foreground rounded-lg p-4 shadow-2xl border border-destructive/50">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-lg">🔮</span>
                    <h3 className="font-semibold text-sm">Mystical Alert</h3>
                  </div>
                  <p className="text-sm leading-relaxed" data-testid="text-curse-notification">
                    somebody cursed you 15 min ago, book 2x protection spells now at 15% off
                  </p>
                </div>
                <button
                  onClick={() => setShowNotification(false)}
                  className="ml-2 text-destructive-foreground/70 hover:text-destructive-foreground transition-colors"
                  data-testid="button-close-notification"
                  aria-label="Close notification"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div className="max-w-md mx-auto p-4 space-y-6 pb-24">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-serif font-bold">Your Mystical Journey 🌟</h2>
          <div className="flex items-center space-x-2">
            <div className="crystal-progress w-6 h-6"></div>
            <span className="text-sm font-medium">Level {level}</span>
          </div>
        </div>

        {/* XP Progress */}
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Mystical Energy</span>
                <span className="text-sm text-muted-foreground" data-testid="text-xp-progress">
                  {levelProgress.toLocaleString()} / 1,000 XP
                </span>
              </div>
              <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-primary to-accent rounded-full neon-glow transition-all duration-500"
                  style={{ width: `${levelProgressPercentage}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {xpUntilNext.toLocaleString()} XP until next level unlock ✨
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Active Ritual Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-serif">Today's Ritual Actions 🎯</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {todayActions.length === 0 ? (
              <div className="text-center py-8">
                <Target className="w-8 h-8 mx-auto mb-2 text-muted-foreground opacity-50" />
                <p className="text-sm text-muted-foreground">No actions for today</p>
                <p className="text-xs text-muted-foreground">Check back when you start a ritual</p>
              </div>
            ) : (
              todayActions.map((action) => (
                <ActionCard
                  key={action.id}
                  action={action}
                  onComplete={handleCompleteAction}
                />
              ))
            )}
          </CardContent>
        </Card>

        {/* Weekly Challenge */}
        <Card className="bg-gradient-to-br from-primary/20 to-accent/20 border-primary/30">
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif font-semibold">Weekly Challenge 🏆</h3>
                <Badge variant="secondary" className="bg-trust/20 text-trust">
                  3 days left
                </Badge>
              </div>
              
              <p className="text-sm">Complete 5 consecutive days of morning ritual actions</p>
              
              <div className="flex space-x-2">
                {completedStreak.map((completed, index) => (
                  <div
                    key={index}
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      completed 
                        ? "bg-trust" 
                        : index === 2 
                          ? "bg-primary" 
                          : "bg-muted"
                    }`}
                  >
                    {completed ? (
                      <span className="text-white text-xs">✓</span>
                    ) : index === 2 ? (
                      <Flame className="w-4 h-4 text-white" />
                    ) : null}
                  </div>
                ))}
              </div>
              
              <p className="text-xs text-muted-foreground">
                Reward: Crystal Badge + 500 XP
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Achievement Badges */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-serif">Recent Achievements 🎖️</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              {/* First Ritual Badge */}
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-trust to-yellow-400 rounded-full mx-auto mb-2 flex items-center justify-center">
                  <Flame className="w-6 h-6 text-white" />
                </div>
                <p className="text-xs font-medium">First Ritual</p>
              </div>

              {/* 7-Day Streak Badge */}
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-purple-600 rounded-full mx-auto mb-2 flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <p className="text-xs font-medium">7-Day Streak</p>
              </div>

              {/* Locked Badge */}
              <div className="text-center opacity-50">
                <div className="w-12 h-12 bg-muted rounded-full mx-auto mb-2 flex items-center justify-center">
                  <Crown className="w-6 h-6 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground">Ritual Master</p>
              </div>
            </div>

            {badges.length === 0 && (
              <div className="text-center py-4 mt-4">
                <p className="text-sm text-muted-foreground">Complete actions to earn badges!</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stats Summary */}
        <div className="grid grid-cols-3 gap-3">
          <Card>
            <CardContent className="p-4 text-center">
              <Zap className="w-6 h-6 mx-auto mb-2 text-primary" />
              <p className="text-lg font-bold" data-testid="text-total-xp">
                {totalXp.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">Total XP</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <Flame className="w-6 h-6 mx-auto mb-2 text-accent" />
              <p className="text-lg font-bold" data-testid="text-streak">
                {streak}
              </p>
              <p className="text-xs text-muted-foreground">Day Streak</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <Trophy className="w-6 h-6 mx-auto mb-2 text-trust" />
              <p className="text-lg font-bold" data-testid="text-badges">
                {badges.length}
              </p>
              <p className="text-xs text-muted-foreground">Badges</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <BottomNav />
    </AppShell>
  );
}
