import { useLocation } from "wouter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AppShell } from "@/components/layout/AppShell";
import { BottomNav } from "@/components/layout/BottomNav";
import { ArrowLeft, CreditCard, Shield, Calendar, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Booking() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState("2024-09-25");
  const [selectedTime, setSelectedTime] = useState("14:00");

  // Fake practitioner data based on URL params
  const practitioner = {
    name: "Luna Starweaver",
    tradition: "Celtic Mysticism",
    rating: 4.9,
    basePrice: 89,
    totalPrice: 97.89,
    serviceFee: 5.89,
    taxes: 3.00
  };

  const ritual = {
    name: "Love & Relationships Ritual",
    duration: "60 minutes",
    description: "A powerful Celtic ritual to attract love and strengthen existing relationships through ancient mystical practices."
  };

  const handleBookNow = () => {
    toast({
      title: "Booking Confirmed! ✨",
      description: `Your ${ritual.name} with ${practitioner.name} is scheduled for ${selectedDate} at ${selectedTime}`,
    });
    // Navigate back to matches or to a confirmation page
    setTimeout(() => setLocation("/matches"), 2000);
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
              <div className="flex items-start space-x-3">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-lg">
                  {practitioner.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <h3 className="font-serif font-semibold" data-testid="text-practitioner-name">
                    {practitioner.name}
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
            </CardContent>
          </Card>

          {/* Ritual Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center space-x-2">
                <span>✨</span>
                <span>Ritual Details</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <h4 className="font-medium" data-testid="text-ritual-name">{ritual.name}</h4>
                <p className="text-sm text-muted-foreground">{ritual.description}</p>
              </div>
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4 text-primary" />
                  <span>{ritual.duration}</span>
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
                <span data-testid="text-base-price">${practitioner.basePrice}</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Platform Service Fee</span>
                <span data-testid="text-service-fee">${practitioner.serviceFee}</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Taxes & Processing</span>
                <span data-testid="text-taxes">${practitioner.taxes}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span data-testid="text-total-price">${practitioner.totalPrice}</span>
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
              data-testid="button-book-now"
            >
              Book Now - ${practitioner.totalPrice}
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