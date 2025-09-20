import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { BottomNav } from "@/components/layout/BottomNav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { EvidenceCard } from "@/components/features/EvidenceCard";
import { ObjectUploader } from "@/components/ObjectUploader";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Camera, Upload } from "lucide-react";
import type { UploadResult } from "@uppy/core";

export default function EvidenceFeed() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [selectedRitualId, setSelectedRitualId] = useState<string | null>(null);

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

  const { data: rituals = [], isLoading: ritualsLoading } = useQuery({
    queryKey: ["/api/rituals/my"],
    enabled: isAuthenticated,
    retry: false,
  });

  const { data: evidence = [], isLoading: evidenceLoading } = useQuery({
    queryKey: ["/api/evidence/ritual", selectedRitualId],
    enabled: isAuthenticated && !!selectedRitualId,
    retry: false,
  });

  const createEvidenceMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/evidence", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/evidence/ritual", selectedRitualId] });
      toast({
        title: "Evidence Uploaded!",
        description: "Your evidence has been submitted for verification.",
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
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const setImageAclMutation = useMutation({
    mutationFn: async (imageURL: string) => {
      const response = await apiRequest("PUT", "/api/evidence-images", { imageURL });
      return response.json();
    },
    onError: (error: Error) => {
      console.error("Error setting image ACL:", error);
    },
  });

  // Select the first active ritual if none selected
  useEffect(() => {
    if (rituals.length > 0 && !selectedRitualId) {
      const activeRitual = rituals.find((r: any) => r.status === 'active') || rituals[0];
      setSelectedRitualId(activeRitual.id);
    }
  }, [rituals, selectedRitualId]);

  const handleGetUploadParameters = async () => {
    try {
      const response = await apiRequest("POST", "/api/objects/upload");
      const data = await response.json();
      return {
        method: 'PUT' as const,
        url: data.uploadURL,
      };
    } catch (error) {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        throw error;
      }
      throw error;
    }
  };

  const handleUploadComplete = async (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful.length > 0 && selectedRitualId) {
      const uploadedFile = result.successful[0];
      const imageURL = uploadedFile.uploadURL;
      
      // Set ACL policy for the uploaded image
      try {
        const aclResponse = await setImageAclMutation.mutateAsync(imageURL);
        const objectPath = aclResponse.objectPath;
        
        // Create evidence entry
        const nextDay = evidence.length + 1;
        await createEvidenceMutation.mutateAsync({
          ritualId: selectedRitualId,
          practitionerId: "temp-practitioner-id", // This should come from the ritual data
          day: nextDay,
          title: `Day ${nextDay} Evidence`,
          description: "Evidence uploaded by practitioner",
          imageUrl: objectPath,
        });
      } catch (error) {
        console.error("Error processing upload:", error);
        toast({
          title: "Upload Error",
          description: "Failed to process uploaded image",
          variant: "destructive",
        });
      }
    }
  };

  if (authLoading || ritualsLoading) {
    return (
      <AppShell>
        <div className="max-w-md mx-auto p-4 space-y-6 pb-24">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-3/4"></div>
            <div className="h-32 bg-muted rounded"></div>
            <div className="h-48 bg-muted rounded"></div>
          </div>
        </div>
        <BottomNav />
      </AppShell>
    );
  }

  if (rituals.length === 0) {
    return (
      <AppShell>
        <div className="max-w-md mx-auto p-4 space-y-6 pb-24">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif font-bold">Evidence Feed 📸</h2>
          </div>

          <div className="text-center py-12">
            <div className="text-6xl mb-4">📸</div>
            <h3 className="text-lg font-serif font-semibold mb-2">No Active Rituals</h3>
            <p className="text-muted-foreground text-sm mb-6">
              You don't have any active rituals that require evidence submission.
            </p>
            <Button variant="outline" onClick={() => window.location.href = "/"}>
              Find Practitioners
            </Button>
          </div>
        </div>
        <BottomNav />
      </AppShell>
    );
  }

  const selectedRitual = rituals.find((r: any) => r.id === selectedRitualId);
  const totalDays = 7; // Default ritual length
  const currentDay = evidence.length + 1;
  const progressPercentage = (evidence.length / totalDays) * 100;
  const completedEvidence = evidence.filter((e: any) => e.verified).length;

  return (
    <AppShell>
      <div className="max-w-md mx-auto p-4 space-y-6 pb-24">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-serif font-bold">Evidence Feed 📸</h2>
          <ObjectUploader
            maxNumberOfFiles={1}
            maxFileSize={10485760} // 10MB
            onGetUploadParameters={handleGetUploadParameters}
            onComplete={handleUploadComplete}
            buttonClassName="p-2 rounded-lg bg-primary text-primary-foreground"
          >
            <Camera className="w-4 h-4" />
          </ObjectUploader>
        </div>

        {/* Ritual Selection */}
        {rituals.length > 1 && (
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Ritual</label>
            <select
              value={selectedRitualId || ""}
              onChange={(e) => setSelectedRitualId(e.target.value)}
              className="w-full p-2 rounded-lg border border-input bg-background"
              data-testid="select-ritual"
            >
              {rituals.map((ritual: any) => (
                <option key={ritual.id} value={ritual.id}>
                  Ritual #{ritual.id.substring(0, 8)} - {ritual.status}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Active Ritual Card */}
        {selectedRitual && (
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg font-serif">
                Protection Ritual Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Progress Ring */}
              <div className="flex items-center space-x-4">
                <div className="relative w-16 h-16">
                  <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                    <path 
                      className="text-muted stroke-current" 
                      strokeWidth="3" 
                      fill="none" 
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path 
                      className="text-primary stroke-current" 
                      strokeWidth="3" 
                      strokeDasharray={`${progressPercentage}, 100`}
                      strokeLinecap="round" 
                      fill="none" 
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-bold" data-testid="text-progress">
                      {Math.round(progressPercentage)}%
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium">Ritual Progress</p>
                  <p className="text-xs text-muted-foreground">
                    {evidence.length} of {totalDays} evidence photos submitted
                  </p>
                </div>
              </div>

              {/* Today's Requirements */}
              {currentDay <= totalDays && (
                <div className="bg-muted/50 rounded-lg p-3">
                  <h4 className="text-sm font-medium mb-2">Today's Evidence Required:</h4>
                  <div className="flex items-center space-x-2">
                    <Camera className="w-4 h-4 text-primary" />
                    <span className="text-sm">Day {currentDay} ritual evidence photo</span>
                  </div>
                </div>
              )}

              <ObjectUploader
                maxNumberOfFiles={1}
                maxFileSize={10485760}
                onGetUploadParameters={handleGetUploadParameters}
                onComplete={handleUploadComplete}
                buttonClassName="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground py-3 rounded-lg font-medium neon-glow"
              >
                <div className="flex items-center justify-center space-x-2">
                  <Upload className="w-4 h-4" />
                  <span>📸 Upload Today's Evidence</span>
                </div>
              </ObjectUploader>
            </CardContent>
          </Card>
        )}

        {/* Evidence Timeline */}
        <div className="space-y-4">
          {evidenceLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-card rounded-xl p-4 border border-border animate-pulse">
                  <div className="flex items-start space-x-3">
                    <div className="w-12 h-12 bg-muted rounded-full"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-muted rounded w-3/4"></div>
                      <div className="h-32 bg-muted rounded"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : evidence.length === 0 ? (
            <div className="text-center py-8">
              <Camera className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-sm text-muted-foreground">No evidence submitted yet</p>
              <p className="text-xs text-muted-foreground">Upload your first evidence photo to get started</p>
            </div>
          ) : (
            <>
              {evidence.map((item: any) => (
                <EvidenceCard key={item.id} evidence={item} />
              ))}
              
              {/* Pending Evidence Placeholder */}
              {currentDay <= totalDays && (
                <EvidenceCard
                  evidence={{
                    id: `pending-${currentDay}`,
                    day: currentDay,
                    title: "Evidence Upload",
                    nonce: "",
                    verified: false,
                    submittedAt: new Date().toISOString(),
                  }}
                  isPending={true}
                />
              )}
            </>
          )}
        </div>
      </div>

      <BottomNav />
    </AppShell>
  );
}
