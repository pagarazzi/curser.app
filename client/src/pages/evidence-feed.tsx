import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { BottomNav } from "@/components/layout/BottomNav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Calendar, Clock, CheckCircle, Package, User, Sparkles } from "lucide-react";

// Mock booking data with dynamic delivery images
const mockBookings = [
  {
    id: "booking-1",
    ritualType: "Love & Relationships",
    practitioner: "Luna Starweaver",
    date: "2024-09-24",
    time: "14:00",
    status: "completed",
    deliveryStatus: "delivered",
    deliveryImage: null, // Will be generated dynamically
    price: "$97.89",
    duration: "60 minutes"
  },
  {
    id: "booking-2", 
    ritualType: "Protection Ritual",
    practitioner: "Sage Moonwhisper",
    date: "2024-09-22",
    time: "16:00",
    status: "completed",
    deliveryStatus: "delivered",
    deliveryImage: null, // Will be generated dynamically
    price: "$89.99",
    duration: "45 minutes"
  },
  {
    id: "booking-3",
    ritualType: "Prosperity & Abundance",
    practitioner: "Aurora Crystalwind",
    date: "2024-09-26",
    time: "18:00",
    status: "upcoming",
    deliveryStatus: "pending",
    deliveryImage: null,
    price: "$124.99",
    duration: "90 minutes"
  },
  {
    id: "booking-4",
    ritualType: "Healing & Wellness",
    practitioner: "River Stormcaller",
    date: "2024-09-20",
    time: "10:00",
    status: "completed", 
    deliveryStatus: "delivered",
    deliveryImage: null, // Will be generated dynamically
    price: "$79.99",
    duration: "60 minutes"
  },
  {
    id: "booking-5",
    ritualType: "Clarity & Wisdom",
    practitioner: "Luna Starweaver",
    date: "2024-09-28",
    time: "20:00",
    status: "upcoming",
    deliveryStatus: "pending", 
    deliveryImage: null,
    price: "$94.99",
    duration: "75 minutes"
  }
];

export default function EvidenceFeed() {
  const { user } = useAuth();
  const [filter, setFilter] = useState<"all" | "delivered" | "upcoming">("all");
  const [generatedImages, setGeneratedImages] = useState<Record<string, string>>({});
  const [imageErrors, setImageErrors] = useState<Record<string, string>>({});

  // Get customer name from profile
  const customerName = (user as any)?.firstName || "Sacred Soul";

  // Generate ritual image mutation
  const generateImageMutation = useMutation({
    mutationFn: async ({ customerName, ritualType, bookingId }: { customerName: string; ritualType: string; bookingId: string }) => {
      const response = await apiRequest("POST", "/api/ritual-images/generate", {
        customerName,
        ritualType,
        bookingId
      });
      const data = await response.json();
      return { imageUrl: data.imageUrl, bookingId };
    },
    onSuccess: (result) => {
      // Store the generated image URL for this specific booking
      setGeneratedImages(prev => ({
        ...prev,
        [result.bookingId]: result.imageUrl
      }));
      // Clear any previous error for this booking
      setImageErrors(prev => ({
        ...prev,
        [result.bookingId]: ""
      }));
    },
    onError: (error: any, variables) => {
      console.error("Failed to generate ritual image:", error);
      setImageErrors(prev => ({
        ...prev,
        [variables.bookingId]: error.message || "Failed to generate image"
      }));
    }
  });

  const filteredBookings = mockBookings.filter(booking => {
    if (filter === "delivered") return booking.deliveryStatus === "delivered";
    if (filter === "upcoming") return booking.status === "upcoming";
    return true;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-trust/20 text-trust";
      case "upcoming": return "bg-primary/20 text-primary";
      default: return "bg-muted/20 text-muted-foreground";
    }
  };

  const getDeliveryStatusColor = (deliveryStatus: string) => {
    switch (deliveryStatus) {
      case "delivered": return "bg-accent/20 text-accent";
      case "pending": return "bg-warning/20 text-warning";
      default: return "bg-muted/20 text-muted-foreground";
    }
  };

  return (
    <AppShell>
      <div className="max-w-md mx-auto p-4 space-y-6 pb-24">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-serif font-bold">Active Bookings 📋</h2>
          <Badge variant="secondary" className="text-xs">
            {filteredBookings.length} bookings
          </Badge>
        </div>

        {/* Filter Tabs */}
        <div className="flex space-x-1 bg-muted p-1 rounded-lg">
          <Button
            variant={filter === "all" ? "default" : "ghost"}
            size="sm"
            onClick={() => setFilter("all")}
            className="flex-1 text-xs"
            data-testid="filter-all"
          >
            All Bookings
          </Button>
          <Button
            variant={filter === "delivered" ? "default" : "ghost"}
            size="sm"
            onClick={() => setFilter("delivered")}
            className="flex-1 text-xs"
            data-testid="filter-delivered"
          >
            Delivered
          </Button>
          <Button
            variant={filter === "upcoming" ? "default" : "ghost"}
            size="sm"
            onClick={() => setFilter("upcoming")}
            className="flex-1 text-xs"
            data-testid="filter-upcoming"
          >
            Upcoming
          </Button>
        </div>

        {/* Customer Info */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <User className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium" data-testid="text-customer-name">
                  Rituals for {customerName}
                </p>
                <p className="text-sm text-muted-foreground">
                  Personalized mystical experiences
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bookings List */}
        <div className="space-y-4">
          {filteredBookings.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🔮</div>
              <h3 className="text-lg font-serif font-semibold mb-2">No bookings found</h3>
              <p className="text-muted-foreground text-sm mb-6">
                Try adjusting your filter or book a new ritual session.
              </p>
              <Button variant="outline">
                Book New Ritual
              </Button>
            </div>
          ) : (
            filteredBookings.map((booking) => (
              <Card key={booking.id} className="border-border">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg font-serif" data-testid={`text-ritual-${booking.id}`}>
                        {booking.ritualType}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        with {booking.practitioner}
                      </p>
                    </div>
                    <Badge className={getStatusColor(booking.status)}>
                      {booking.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Booking Details */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-primary" />
                      <span>{booking.date}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-primary" />
                      <span>{booking.time}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-muted-foreground">Duration:</span>
                      <span>{booking.duration}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-muted-foreground">Price:</span>
                      <span className="font-medium">{booking.price}</span>
                    </div>
                  </div>

                  {/* Delivery Section */}
                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <Package className="w-4 h-4 text-primary" />
                        <span className="text-sm font-medium">Ritual Delivery</span>
                      </div>
                      <Badge className={getDeliveryStatusColor(booking.deliveryStatus)}>
                        {booking.deliveryStatus}
                      </Badge>
                    </div>

                    {booking.deliveryStatus === "delivered" ? (
                      <div className="space-y-3">
                        {generatedImages[booking.id] ? (
                          <div className="relative rounded-lg overflow-hidden">
                            <img 
                              src={generatedImages[booking.id]}
                              alt={`${booking.ritualType} ritual POV for ${customerName}`}
                              className="w-full h-48 object-cover"
                              data-testid={`image-delivery-${booking.id}`}
                              style={{
                                imageRendering: 'auto',
                                filter: 'sepia(0.15) contrast(1.05) brightness(0.9) blur(0.5px) saturate(0.85)'
                              }}
                            />
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
                              <div className="flex items-center space-x-1 text-white text-sm">
                                <CheckCircle className="w-4 h-4" />
                                <span>TikTok-style POV ritual completed for {customerName}</span>
                              </div>
                            </div>
                          </div>
                        ) : imageErrors[booking.id] ? (
                          <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 text-center">
                            <div className="text-red-600 dark:text-red-400 text-sm mb-2">
                              {imageErrors[booking.id]}
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => generateImageMutation.mutate({ 
                                customerName, 
                                ritualType: booking.ritualType, 
                                bookingId: booking.id 
                              })}
                              disabled={generateImageMutation.isPending}
                              data-testid={`button-retry-${booking.id}`}
                            >
                              Try Again
                            </Button>
                          </div>
                        ) : (
                          <div className="bg-muted/50 rounded-lg p-4 text-center">
                            <Button
                              size="sm"
                              onClick={() => generateImageMutation.mutate({ 
                                customerName, 
                                ritualType: booking.ritualType, 
                                bookingId: booking.id 
                              })}
                              disabled={generateImageMutation.isPending}
                              className="mb-2"
                              data-testid={`button-generate-${booking.id}`}
                            >
                              {generateImageMutation.isPending ? (
                                <>
                                  <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                                  Generating POV Ritual...
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-4 h-4 mr-2" />
                                  Generate TikTok POV Delivery
                                </>
                              )}
                            </Button>
                            <p className="text-xs text-muted-foreground">
                              Click to generate your personalized ritual proof of completion
                            </p>
                            {generateImageMutation.isPending && (
                              <p className="text-xs text-primary mt-2">
                                Creating authentic POV ritual with your name...
                              </p>
                            )}
                          </div>
                        )}
                        <p className="text-xs text-muted-foreground">
                          ✨ Your personalized TikTok-style POV ritual with mystical energy channeled specifically for {customerName}
                        </p>
                      </div>
                    ) : (
                      <div className="bg-muted/50 rounded-lg p-3 text-center">
                        <Package className="w-8 h-8 mx-auto mb-2 text-muted-foreground opacity-50" />
                        <p className="text-sm text-muted-foreground">
                          {booking.status === "upcoming" 
                            ? "Ritual delivery will be available after completion" 
                            : "Processing your personalized ritual..."}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-2 pt-2">
                    {booking.status === "upcoming" ? (
                      <>
                        <Button variant="outline" size="sm" className="flex-1">
                          Reschedule
                        </Button>
                        <Button variant="outline" size="sm" className="flex-1">
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button variant="outline" size="sm" className="flex-1">
                          Book Again
                        </Button>
                        <Button variant="outline" size="sm" className="flex-1">
                          Rate Experience
                        </Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      <BottomNav />
    </AppShell>
  );
}