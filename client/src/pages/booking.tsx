import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AppShell } from "@/components/layout/AppShell";
import { BottomNav } from "@/components/layout/BottomNav";
import { ArrowLeft, CreditCard, Shield, Calendar, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function Booking() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState("2024-09-25");
  const [selectedTime, setSelectedTime] = useState("14:00");
  const [note, setNote] = useState("");
  
  // Get practitioner and ritual type from URL parameters using robust parsing
  const urlParams = new URLSearchParams(window.location.search);
  const selectedPractitionerId = urlParams.get('practitioner') || '';
  const selectedRitualTypeId = urlParams.get('ritual') || '';

  // Get practitioners for booking
  const { data: practitioners = [], isLoading: practitionersLoading } = useQuery({
    queryKey: ["/api/practitioners"],
  }) as { data: any[], isLoading: boolean };

  // Get ritual types
  const { data: ritualTypes = [], isLoading: ritualTypesLoading } = useQuery({
    queryKey: ["/api/ritual-types"],
  }) as { data: any[], isLoading: boolean };
  
  const isDataLoading = practitionersLoading || ritualTypesLoading;

  // Find selected practitioner and ritual type (no fallbacks - must match URL params)
  const practitioner = practitioners.find(p => p.id === selectedPractitionerId);
  const ritualType = ritualTypes.find(rt => rt.id === selectedRitualTypeId);
  
  // Check if we have valid selections
  const hasValidSelections = practitioner && ritualType && !isDataLoading;

  // Validate URL parameters and redirect if invalid
  useEffect(() => {
    if (!selectedPractitionerId || !selectedRitualTypeId) {
      toast({
        title: "Please select a practitioner and ritual type",
        description: "You'll be redirected to make your selections.",
        variant: "destructive",
      });
      setTimeout(() => setLocation("/matches"), 2000);
      return;
    }
    
    // Once data is loaded, validate that the IDs exist
    if (practitioners.length > 0 && ritualTypes.length > 0) {
      const practitionerExists = practitioners.some(p => p.id === selectedPractitionerId);
      const ritualTypeExists = ritualTypes.some(rt => rt.id === selectedRitualTypeId);
      
      if (!practitionerExists || !ritualTypeExists) {
        toast({
          title: "Invalid selection",
          description: "The selected practitioner or ritual type is no longer available. Please make a new selection.",
          variant: "destructive",
        });
        setTimeout(() => setLocation("/matches"), 2000);
      }
    }
  }, [selectedPractitionerId, selectedRitualTypeId, practitioners, ritualTypes, setLocation, toast]);

  // Create booking mutation
  const createBookingMutation = useMutation({
    mutationFn: async (bookingData: any) => {
      const response = await apiRequest("POST", "/api/rituals", bookingData);
      return response.json();
    },
    onSuccess: (ritual) => {
      // Invalidate cache to refresh evidence feed
      queryClient.invalidateQueries({ queryKey: ["/api/rituals/my"] });
      
      toast({
        title: "Booking Confirmed! ✨",
        description: `Your ${ritualType.name} ritual with ${practitioner.displayName} is scheduled for ${selectedDate} at ${selectedTime}`,
      });
      // Navigate to evidence feed to see the new booking
      setTimeout(() => setLocation("/evidence-feed"), 2000);
    },
    onError: (error: any) => {
      console.error("Failed to create booking:", error);
      toast({
        title: "Booking Failed",
        description: "Failed to create your booking. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleBookNow = () => {
    if (!hasValidSelections) {
      toast({
        title: "Invalid selection",
        description: "Please return to matches and make a valid selection.",
        variant: "destructive",
      });
      return;
    }
    
    createBookingMutation.mutate({
      practitionerId: practitioner.id,
      ritualType: ritualType.name,
      title: `${ritualType.name} Ritual`,
      price: 122.81,
      scheduledDate: selectedDate,
      scheduledTime: selectedTime,
      note: note.trim() || undefined
    });
  };

  return (
    <AppShell>
      <div className="max-w-md mx-auto pb-24">
        {/* Header */}
        <div className="flex items-center p-4 space-x-3">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => setLocation("/matches")}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-serif font-bold">Book Your Ritual</h1>
        </div>

        <div className="px-4 space-y-6">
          {/* Practitioner Summary */}
          <Card>
            <CardContent className="p-4">
              {isDataLoading || !practitioner ? (
                <div className="flex items-start space-x-3 animate-pulse">
                  <div className="w-16 h-16 rounded-full bg-muted"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </div>
                </div>
              ) : (
                <div className="flex items-start space-x-3">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-lg">
                    {practitioner.displayName?.charAt(0) || practitioner.name?.charAt(0) || "P"}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-serif font-semibold" data-testid="text-practitioner-name">
                      {practitioner.displayName || practitioner.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {practitioner.tradition} • ⭐ {practitioner.rating}
                    </p>
                    <div className="flex items-center space-x-1 mt-1">
                      <div className="w-2 h-2 bg-trust rounded-full"></div>
                      <span className="text-xs text-trust font-medium">VERIFIED</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Ritual Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center space-x-2">
                <span>{ritualType?.emoji || "✨"}</span>
                <span>Ritual Details</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {isDataLoading || !ritualType ? (
                <div className="space-y-2 animate-pulse">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-full"></div>
                  <div className="h-3 bg-muted rounded w-5/6"></div>
                </div>
              ) : (
                <div>
                  <h4 className="font-medium" data-testid="text-ritual-name">{ritualType.name} Ritual</h4>
                  <p className="text-sm text-muted-foreground">{ritualType.description}</p>
                </div>
              )}
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4 text-primary" />
                  <span>60 minutes</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4 text-primary" />
                  <span>Remote Session</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Date & Time Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Select Date & Time</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="date">Preferred Date</Label>
                <Input 
                  id="date"
                  type="date" 
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="mt-1"
                  data-testid="input-date"
                />
              </div>
              <div>
                <Label htmlFor="time">Preferred Time</Label>
                <select 
                  id="time"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-input rounded-md bg-background"
                  data-testid="select-time"
                >
                  <option value="10:00">10:00 AM</option>
                  <option value="12:00">12:00 PM</option>
                  <option value="14:00">2:00 PM</option>
                  <option value="16:00">4:00 PM</option>
                  <option value="18:00">6:00 PM</option>
                  <option value="20:00">8:00 PM</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Special Notes */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Special Notes (Optional)</CardTitle>
            </CardHeader>
            <CardContent>
              <div>
                <Label htmlFor="note">Additional instructions or special requests</Label>
                <Textarea 
                  id="note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Share any specific intentions, requests, or details about your situation that might help the practitioner..."
                  className="mt-1 min-h-[80px]"
                  maxLength={500}
                  data-testid="textarea-note"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {note.length}/500 characters
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Pricing Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center space-x-2">
                <CreditCard className="w-5 h-5" />
                <span>Pricing Breakdown</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span>Base Ritual Fee</span>
                <span data-testid="text-base-price">$89</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Platform Service Fee</span>
                <span data-testid="text-service-fee">$5.89</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Taxes & Processing</span>
                <span data-testid="text-taxes">$3.00</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>CA Benefits 2%</span>
                <span data-testid="text-ca-benefits">$1.78</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Priority Delivery 5%</span>
                <span data-testid="text-priority-delivery">$4.45</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>CO2 Offset Fee 1%</span>
                <span data-testid="text-co2-offset">$0.89</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Tip included 20%</span>
                <span data-testid="text-tip">$17.80</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span data-testid="text-total-price">$122.81</span>
              </div>
            </CardContent>
          </Card>

          {/* Security Notice */}
          <Card className="border-trust/20 bg-trust/5">
            <CardContent className="p-4">
              <div className="flex items-start space-x-2">
                <Shield className="w-5 h-5 text-trust mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-trust">Secure & Protected</p>
                  <p className="text-muted-foreground">
                    Your payment is protected by our trust & safety guarantee. 
                    Full refund available if ritual is not completed as promised.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Book Now Button */}
          <div className="space-y-3">
            <Button 
              className="w-full h-12 text-lg font-semibold"
              onClick={handleBookNow}
              disabled={!hasValidSelections || createBookingMutation.isPending || isDataLoading}
              data-testid="button-book-now"
            >
              {createBookingMutation.isPending 
                ? "Booking..." 
                : !hasValidSelections || isDataLoading
                  ? "Loading..."
                  : "Book Now - $122.81"}
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              By booking, you agree to our Terms of Service and acknowledge our 
              Practitioner Code of Ethics applies to this session.
            </p>
          </div>
        </div>
      </div>

      <BottomNav />
    </AppShell>
  );
}