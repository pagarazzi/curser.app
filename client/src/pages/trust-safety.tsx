import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { BottomNav } from "@/components/layout/BottomNav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { 
  Shield, 
  CheckCircle, 
  AlertTriangle, 
  Phone, 
  FileText,
  Flag,
  Users,
  IdCard,
  Award,
  TreePine
} from "lucide-react";

export default function TrustSafety() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [showDisputeForm, setShowDisputeForm] = useState(false);
  const [disputeType, setDisputeType] = useState("");
  const [disputeDescription, setDisputeDescription] = useState("");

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

  const { data: disputes = [], isLoading: disputesLoading } = useQuery({
    queryKey: ["/api/disputes/my"], // This would need to be implemented
    enabled: isAuthenticated,
    retry: false,
  });

  const createDisputeMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/disputes", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/disputes/my"] });
      setShowDisputeForm(false);
      setDisputeType("");
      setDisputeDescription("");
      toast({
        title: "Dispute Submitted",
        description: "Your dispute has been submitted and will be reviewed by our team.",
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

  const handleSubmitDispute = () => {
    if (!disputeType || !disputeDescription.trim()) {
      toast({
        title: "Missing Information",
        description: "Please select a dispute type and provide a description.",
        variant: "destructive",
      });
      return;
    }

    createDisputeMutation.mutate({
      type: disputeType,
      description: disputeDescription,
      // In a real app, this would include the ritual ID and respondent ID
      respondentId: "temp-respondent-id",
    });
  };

  if (authLoading) {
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

  return (
    <AppShell>
      <div className="max-w-md mx-auto p-4 space-y-6 pb-24">
        <div className="flex items-center space-x-3">
          <Shield className="w-6 h-6 text-trust" />
          <h2 className="text-xl font-serif font-bold">Trust & Safety</h2>
        </div>

        {/* Verification Status */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-serif flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-trust" />
              <span>Practitioner Verification ✅</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <IdCard className="w-4 h-4 text-trust" />
                  <span className="text-sm">Identity Verified</span>
                </div>
                <CheckCircle className="w-4 h-4 text-trust" />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <TreePine className="w-4 h-4 text-trust" />
                  <span className="text-sm">Lineage Verified</span>
                </div>
                <CheckCircle className="w-4 h-4 text-trust" />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Award className="w-4 h-4 text-trust" />
                  <span className="text-sm">Training Verified</span>
                </div>
                <CheckCircle className="w-4 h-4 text-trust" />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Users className="w-4 h-4 text-trust" />
                  <span className="text-sm">References Verified</span>
                </div>
                <CheckCircle className="w-4 h-4 text-trust" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Important Notice */}
        <Card className="bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800">
          <CardContent className="pt-6">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-medium text-yellow-800 dark:text-yellow-200 mb-2">
                  Important Disclaimer
                </h4>
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                  Curser does not guarantee specific outcomes from ritual work. We verify practitioner 
                  authenticity and process adherence, not metaphysical results. All work is for 
                  spiritual/personal development purposes.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Dispute Process */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-serif flex items-center space-x-2">
              <Shield className="w-5 h-5 text-primary" />
              <span>Issue Resolution Process 🛡️</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary text-sm font-bold">1</span>
                </div>
                <div>
                  <h4 className="font-medium text-sm">Process Review</h4>
                  <p className="text-xs text-muted-foreground">
                    We review if the practitioner followed their stated process and provided required evidence
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary text-sm font-bold">2</span>
                </div>
                <div>
                  <h4 className="font-medium text-sm">Evidence Verification</h4>
                  <p className="text-xs text-muted-foreground">
                    Technical verification of photo authenticity and timeline compliance
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary text-sm font-bold">3</span>
                </div>
                <div>
                  <h4 className="font-medium text-sm">Resolution</h4>
                  <p className="text-xs text-muted-foreground">
                    Refund if process not followed, mediation for communication issues
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Active Disputes */}
        {disputes.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-serif">Your Disputes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {disputes.map((dispute: any) => (
                <div key={dispute.id} className="border border-border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Dispute #{dispute.id.substring(0, 8)}</span>
                    <Badge variant={
                      dispute.status === 'resolved' ? 'default' :
                      dispute.status === 'investigating' ? 'secondary' : 'outline'
                    }>
                      {dispute.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{dispute.type}</p>
                  <p className="text-sm mt-1">{dispute.description}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Dispute Form */}
        {showDisputeForm ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-serif">Report an Issue</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Issue Type</label>
                <Select value={disputeType} onValueChange={setDisputeType}>
                  <SelectTrigger data-testid="select-dispute-type">
                    <SelectValue placeholder="Select issue type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="process_not_followed">Process Not Followed</SelectItem>
                    <SelectItem value="communication_issue">Communication Issue</SelectItem>
                    <SelectItem value="evidence_issue">Evidence Issue</SelectItem>
                    <SelectItem value="payment_issue">Payment Issue</SelectItem>
                    <SelectItem value="safety_concern">Safety Concern</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Description</label>
                <Textarea
                  value={disputeDescription}
                  onChange={(e) => setDisputeDescription(e.target.value)}
                  placeholder="Please provide detailed information about the issue..."
                  rows={4}
                  data-testid="textarea-dispute-description"
                />
              </div>

              <div className="flex space-x-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowDisputeForm(false)}
                  data-testid="button-cancel-dispute"
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1"
                  onClick={handleSubmitDispute}
                  disabled={createDisputeMutation.isPending}
                  data-testid="button-submit-dispute"
                >
                  {createDisputeMutation.isPending ? "Submitting..." : "Submit"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          /* Quick Actions */
          <div className="space-y-3">
            <Button
              className="w-full bg-destructive text-destructive-foreground py-3 rounded-lg font-medium"
              onClick={() => setShowDisputeForm(true)}
              data-testid="button-report-issue"
            >
              <Flag className="w-4 h-4 mr-2" />
              🚨 Report an Issue
            </Button>
            
            <Button
              variant="secondary"
              className="w-full py-3 rounded-lg font-medium"
              data-testid="button-contact-support"
            >
              <Phone className="w-4 h-4 mr-2" />
              📞 Contact Support
            </Button>
            
            <Button
              variant="outline"
              className="w-full py-3 rounded-lg font-medium"
              data-testid="button-safety-guidelines"
            >
              <FileText className="w-4 h-4 mr-2" />
              📋 View Safety Guidelines
            </Button>
          </div>
        )}

        {/* Safety Tips */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-serif">Safety Guidelines</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-sm space-y-2">
              <p>• Always communicate through the Curser platform</p>
              <p>• Never share personal contact information</p>
              <p>• Report any requests for additional payments outside the platform</p>
              <p>• Trust your instincts - report concerning behavior immediately</p>
              <p>• Keep evidence of all communications</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <BottomNav />
    </AppShell>
  );
}
