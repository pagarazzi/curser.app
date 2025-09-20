import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { BottomNav } from "@/components/layout/BottomNav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { 
  Flame, 
  Star, 
  Plus, 
  Camera, 
  User, 
  MessageCircle, 
  Check,
  TrendingUp,
  Clock,
  Target
} from "lucide-react";
import { useEffect } from "react";

export default function PractitionerDashboard() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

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

  const { data: practitioner, isLoading: practitionerLoading } = useQuery({
    queryKey: ["/api/practitioners/me"],
    enabled: isAuthenticated,
    retry: false,
  });

  const { data: rituals = [], isLoading: ritualsLoading } = useQuery({
    queryKey: ["/api/rituals/practitioner"],
    enabled: isAuthenticated && !!practitioner,
    retry: false,
  });

  const createPractitionerMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/practitioners", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/practitioners/me"] });
      toast({
        title: "Success!",
        description: "Your practitioner profile has been created!",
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

  const handleCreateProfile = () => {
    createPractitionerMutation.mutate({
      displayName: user?.firstName && user?.lastName 
        ? `${user.firstName} ${user.lastName}` 
        : user?.email?.split('@')[0] || "Mystical Practitioner",
      bio: "Experienced practitioner ready to help clients on their spiritual journey.",
      tradition: "Eclectic",
      yearsExperience: 1,
      specialties: ["protection", "cleansing"],
    });
  };

  if (authLoading || practitionerLoading) {
    return (
      <AppShell>
        <div className="max-w-md mx-auto p-4 space-y-6 pb-24">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-3/4"></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="h-20 bg-muted rounded"></div>
              <div className="h-20 bg-muted rounded"></div>
            </div>
            <div className="h-32 bg-muted rounded"></div>
          </div>
        </div>
        <BottomNav />
      </AppShell>
    );
  }

  // Show profile creation if no practitioner profile exists
  if (!practitioner) {
    return (
      <AppShell>
        <div className="max-w-md mx-auto p-4 space-y-6 pb-24">
          <div className="text-center space-y-6 pt-8">
            <div className="constellation-bg h-32 w-32 mx-auto rounded-full flex items-center justify-center">
              <User className="w-16 h-16 text-primary neon-glow" />
            </div>
            
            <div>
              <h2 className="text-2xl font-serif font-bold text-foreground">
                Become a Practitioner ✨
              </h2>
              <p className="text-muted-foreground mt-2">
                Share your mystical gifts with seekers worldwide
              </p>
            </div>

            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-trust/20 rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-trust" />
                    </div>
                    <span className="text-sm">Verified practitioner status</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                      <TrendingUp className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-sm">Performance tracking & KPIs</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-accent/20 rounded-full flex items-center justify-center">
                      <Target className="w-4 h-4 text-accent" />
                    </div>
                    <span className="text-sm">Secure escrow payments</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button
              className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground py-4 rounded-lg font-medium neon-glow"
              onClick={handleCreateProfile}
              disabled={createPractitionerMutation.isPending}
              data-testid="button-create-practitioner"
            >
              {createPractitionerMutation.isPending ? "Creating Profile..." : "Create Practitioner Profile"}
            </Button>
          </div>
        </div>
        <BottomNav />
      </AppShell>
    );
  }

  const activeRituals = rituals.filter((r: any) => r.status === 'active').length;
  const completedRituals = practitioner.completedRituals || 0;
  const rating = Number(practitioner.rating) || 0;
  const onTimePercentage = Number(practitioner.onTimePercentage) || 0;
  const evidenceCompleteness = Number(practitioner.evidenceCompleteness) || 0;
  const clientActionRate = Number(practitioner.clientActionRate) || 0;

  return (
    <AppShell>
      <div className="max-w-md mx-auto p-4 space-y-6 pb-24">
        {/* Dashboard Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-serif font-bold">Dashboard ✨</h2>
            <p className="text-sm text-muted-foreground">
              Welcome back, {practitioner.displayName}
            </p>
          </div>
          {/* Avatar */}
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-lg">
            {practitioner.displayName.charAt(0).toUpperCase()}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-primary" data-testid="text-active-rituals">
                    {activeRituals}
                  </p>
                  <p className="text-xs text-muted-foreground">Active Rituals</p>
                </div>
                <Flame className="w-5 h-5 text-primary" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-trust" data-testid="text-rating">
                    {rating.toFixed(1)}
                  </p>
                  <p className="text-xs text-muted-foreground">Rating</p>
                </div>
                <Star className="w-5 h-5 text-trust" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Performance KPIs */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-serif">This Month's Performance 📊</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>On-time Delivery</span>
                <span className="font-medium">{onTimePercentage.toFixed(0)}%</span>
              </div>
              <Progress value={onTimePercentage} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Evidence Quality</span>
                <span className="font-medium">{evidenceCompleteness.toFixed(0)}%</span>
              </div>
              <Progress value={evidenceCompleteness} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Client Satisfaction</span>
                <span className="font-medium">{clientActionRate.toFixed(0)}%</span>
              </div>
              <Progress value={clientActionRate} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <Button 
            className="bg-primary text-primary-foreground p-4 rounded-xl text-center h-auto flex flex-col space-y-2"
            data-testid="button-create-offer"
          >
            <Plus className="w-6 h-6" />
            <span className="text-sm font-medium">Create Offer</span>
          </Button>
          
          <Button 
            className="bg-accent text-accent-foreground p-4 rounded-xl text-center h-auto flex flex-col space-y-2"
            data-testid="button-upload-evidence"
          >
            <Camera className="w-6 h-6" />
            <span className="text-sm font-medium">Upload Evidence</span>
          </Button>
          
          <Button 
            variant="secondary"
            className="p-4 rounded-xl text-center h-auto flex flex-col space-y-2"
            data-testid="button-edit-profile"
          >
            <User className="w-6 h-6" />
            <span className="text-sm font-medium">Edit Profile</span>
          </Button>
          
          <Button 
            variant="outline"
            className="p-4 rounded-xl text-center h-auto flex flex-col space-y-2"
            data-testid="button-messages"
          >
            <MessageCircle className="w-6 h-6" />
            <span className="text-sm font-medium">Messages</span>
          </Button>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-serif">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {rituals.length === 0 ? (
              <div className="text-center py-8">
                <Star className="w-8 h-8 mx-auto mb-2 text-muted-foreground opacity-50" />
                <p className="text-sm text-muted-foreground">No recent activity</p>
                <p className="text-xs text-muted-foreground">Your ritual activity will appear here</p>
              </div>
            ) : (
              <div className="space-y-3">
                {rituals.slice(0, 3).map((ritual: any) => (
                  <div key={ritual.id} className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-trust/20 rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-trust" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Ritual in progress</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(ritual.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Verification Status */}
        {practitioner.verified && (
          <Card className="border-trust/30 bg-trust/5">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-trust/20 rounded-full flex items-center justify-center">
                  <Check className="w-4 h-4 text-trust" />
                </div>
                <div>
                  <p className="font-medium text-trust">Verified Practitioner</p>
                  <p className="text-xs text-muted-foreground">
                    Your profile has been verified by our trust & safety team
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <BottomNav />
    </AppShell>
  );
}
