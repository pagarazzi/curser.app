import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { CreditCard, Shield, Clock, Star } from "lucide-react";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
let stripePromise: Promise<any> | null = null;
if (import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);
} else {
  console.warn('Stripe not configured - payment features will be disabled');
}

const CheckoutForm = ({ proposal }: { proposal: any }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/evidence-feed`,
        },
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Payment Successful! ✨",
          description: "Your ritual has been scheduled and funds are in escrow.",
        });
        setLocation("/evidence-feed");
      }
    } catch (error) {
      toast({
        title: "Payment Error",
        description: "An unexpected error occurred during payment.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-serif flex items-center space-x-2">
            <CreditCard className="w-5 h-5 text-primary" />
            <span>Payment Details</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <PaymentElement 
            options={{
              layout: "tabs"
            }}
          />
        </CardContent>
      </Card>

      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="pt-6">
          <div className="flex items-center space-x-3 mb-4">
            <Shield className="w-5 h-5 text-primary" />
            <h3 className="font-serif font-semibold text-primary">Escrow Protection</h3>
          </div>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>• Your payment is held securely until ritual completion</p>
            <p>• Funds are only released when evidence is verified</p>
            <p>• Full refund if process requirements aren't met</p>
            <p>• 24/7 dispute resolution support available</p>
          </div>
        </CardContent>
      </Card>

      <Button
        type="submit"
        className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground py-4 rounded-lg font-medium neon-glow"
        disabled={!stripe || !elements || isProcessing}
        data-testid="button-confirm-payment"
      >
        {isProcessing ? (
          <div className="flex items-center space-x-2">
            <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
            <span>Processing Payment...</span>
          </div>
        ) : (
          `Confirm Payment - $${Number(proposal?.price || 0).toFixed(2)}`
        )}
      </Button>
    </form>
  );
};

export default function Checkout() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [clientSecret, setClientSecret] = useState("");
  const [, setLocation] = useLocation();

  // Mock proposal data - in real app this would come from URL params or query
  const mockProposal = {
    id: "proposal-123",
    title: "7-Day Protection Ritual",
    practitioner: {
      displayName: "Luna Mystique",
      rating: "4.9",
      tradition: "Hereditary Wise Woman",
      yearsExperience: 15,
      onTimePercentage: 98,
      evidenceCompleteness: 100,
    },
    price: 150,
    duration: 7,
    description: "A comprehensive protection ritual using traditional methods passed down through generations. Includes daily candle work, blessing oils, and protective ward creation.",
    methodology: "Traditional European folk magic techniques",
    materials: ["White candles", "Protection oils", "Sea salt", "Sage", "Protective crystals"],
  };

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

  useEffect(() => {
    if (isAuthenticated && stripePromise) {
      // Create PaymentIntent as soon as the page loads
      const createPaymentIntent = async () => {
        try {
          const response = await apiRequest("POST", "/api/create-payment-intent", { 
            amount: mockProposal.price 
          });
          const data = await response.json();
          setClientSecret(data.clientSecret);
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
            return;
          }
          toast({
            title: "Payment Setup Failed",
            description: "Unable to initialize payment. Please try again.",
            variant: "destructive",
          });
          setLocation("/matches");
        }
      };

      createPaymentIntent();
    }
  }, [isAuthenticated, toast, setLocation]);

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
      </AppShell>
    );
  }

  if (!clientSecret && stripePromise) {
    return (
      <AppShell>
        <div className="max-w-md mx-auto p-4 min-h-screen flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto" aria-label="Loading"/>
            <p className="text-sm text-muted-foreground">Setting up secure payment...</p>
          </div>
        </div>
      </AppShell>
    );
  }

  // Conditional rendering based on Stripe availability
  const content = (
    <div className="max-w-md mx-auto p-4 space-y-6 pb-24">
          {/* Header */}
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-serif font-bold text-foreground">
              Secure Checkout ✨
            </h1>
            <p className="text-muted-foreground">
              Complete your ritual booking with escrow protection
            </p>
          </div>

          {/* Proposal Summary */}
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg font-serif">Ritual Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg" data-testid="text-proposal-title">
                  {mockProposal.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {mockProposal.duration} days • {mockProposal.methodology}
                </p>
              </div>

              <Separator />

              {/* Practitioner Info */}
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold">
                  {mockProposal.practitioner.displayName.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="font-medium" data-testid="text-practitioner-name">
                    {mockProposal.practitioner.displayName}
                  </p>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <div className="flex items-center space-x-1">
                      <Star className="w-3 h-3 text-trust fill-current" />
                      <span>{mockProposal.practitioner.rating}</span>
                    </div>
                    <span>•</span>
                    <span>{mockProposal.practitioner.yearsExperience} years</span>
                  </div>
                </div>
                <Badge className="bg-trust/20 text-trust">VERIFIED</Badge>
              </div>

              <Separator />

              {/* KPIs */}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="text-center p-2 bg-trust/10 rounded-lg">
                  <p className="font-medium text-trust">{mockProposal.practitioner.onTimePercentage}%</p>
                  <p className="text-xs text-muted-foreground">On-time</p>
                </div>
                <div className="text-center p-2 bg-primary/10 rounded-lg">
                  <p className="font-medium text-primary">{mockProposal.practitioner.evidenceCompleteness}%</p>
                  <p className="text-xs text-muted-foreground">Evidence</p>
                </div>
              </div>

              <Separator />

              {/* Materials */}
              <div>
                <h4 className="font-medium mb-2">Included Materials:</h4>
                <div className="flex flex-wrap gap-1">
                  {mockProposal.materials.map((material, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {material}
                    </Badge>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Timeline */}
              <div className="flex items-center space-x-3 text-sm">
                <Clock className="w-4 h-4 text-primary" />
                <div>
                  <p className="font-medium">Expected Timeline</p>
                  <p className="text-muted-foreground">
                    {mockProposal.duration} days starting within 24 hours
                  </p>
                </div>
              </div>

              <Separator />

              {/* Price Breakdown */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Ritual service</span>
                  <span>${mockProposal.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Platform fee</span>
                  <span>$0.00</span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Processing fee</span>
                  <span>$0.00</span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span data-testid="text-total-price">
                    ${mockProposal.price.toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Checkout Form or Payment Disabled Message */}
          {stripePromise ? (
            <CheckoutForm proposal={mockProposal} />
          ) : (
            <Card>
              <CardContent className="p-6">
                <div className="text-center space-y-4">
                  <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                    <CreditCard className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium">Payments Currently Disabled</h3>
                    <p className="text-sm text-muted-foreground mt-2">
                      Payment functionality is not configured. This ritual booking would normally proceed to secure payment processing.
                    </p>
                  </div>
                  <Button 
                    className="w-full bg-gradient-to-r from-primary to-accent"
                    onClick={() => {
                      toast({
                        title: "Booking Simulated",
                        description: "In production, this would process payment and start your ritual.",
                      });
                      setLocation("/evidence-feed");
                    }}
                    data-testid="button-simulate-booking"
                  >
                    Simulate Booking (No Payment)
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Back Button */}
          <Button
            variant="outline"
            className="w-full"
            onClick={() => setLocation("/matches")}
            data-testid="button-back-to-matches"
          >
            Back to Matches
          </Button>
        </div>
  );

  return (
    <AppShell>
      {stripePromise ? (
        <Elements stripe={stripePromise} options={{ clientSecret }}>
          {content}
        </Elements>
      ) : (
        content
      )}
    </AppShell>
  );
}
