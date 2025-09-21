import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { BottomNav } from "@/components/layout/BottomNav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { Calendar, Clock, CheckCircle, Package, User, X } from "lucide-react";

// Component to show pre-generated ritual images
function PreGeneratedRitualImage({ booking, customerName, refreshTrigger }: { booking: any, customerName: string, refreshTrigger?: number }) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showFullImage, setShowFullImage] = useState(false);
  
  const checkImageExists = async () => {
    try {
      const response = await fetch(`/api/ritual-images/list/${booking.id}`);
      if (response.ok) {
        const data = await response.json();
        if (data.imageUrl) {
          setImageUrl(data.imageUrl);
          setImageLoaded(true);
          setIsGenerating(false);
        } else {
          // For newly delivered bookings without images, show generation state
          if (booking.deliveryStatus === 'delivered' && !imageLoaded) {
            setIsGenerating(true);
          }
        }
      }
    } catch (error) {
      console.log(`No pre-generated image found for booking ${booking.id}`);
    }
  };
  
  useEffect(() => {
    // Check on initial load and when refresh is triggered
    checkImageExists();
  }, [booking.id, booking.deliveryStatus, customerName, refreshTrigger]);
  
  // Show AI generation loading state
  if (isGenerating && !imageLoaded) {
    return (
      <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-lg p-4 text-center border border-primary/20">
        <div className="flex flex-col items-center space-y-3">
          <div className="relative">
            <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-lg">✨</span>
            </div>
          </div>
          <div className="space-y-1">
            <p className="font-medium text-primary">image loading</p>
          </div>
        </div>
      </div>
    );
  }
  
  // Show placeholder if not delivered yet
  if (!imageLoaded || !imageUrl) {
    return (
      <div className="bg-muted/50 rounded-lg p-3 text-center">
        <Package className="w-8 h-8 mx-auto mb-2 text-muted-foreground opacity-50" />
        <p className="text-sm text-muted-foreground">
          {booking.deliveryStatus === 'delivered' ? 'Ritual delivery complete' : 'Awaiting ritual completion'}
        </p>
      </div>
    );
  }
  
  return (
    <>
      <div className="relative rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition-opacity" onClick={() => setShowFullImage(true)}>
        <img 
          src={imageUrl}
          alt={`${booking.ritualType} ritual POV for ${customerName}`}
          className="w-full h-48 object-cover"
          data-testid={`image-delivery-${booking.id}`}
          style={{
            imageRendering: 'auto',
            filter: 'sepia(0.15) contrast(1.05) brightness(0.9) blur(0.5px) saturate(0.85)'
          }}
        />
        <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
          <div className="text-white text-sm font-medium bg-black/50 px-2 py-1 rounded">Click to view full size</div>
        </div>
      </div>
      
      {/* Full Scale Image Modal */}
      {showFullImage && (
        <div 
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setShowFullImage(false)}
        >
          <div className="relative w-full h-full flex items-center justify-center">
            <button 
              className="absolute top-4 right-4 z-10 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                setShowFullImage(false);
              }}
              data-testid="button-close-fullscreen"
            >
              <X className="w-6 h-6" />
            </button>
            <img 
              src={imageUrl}
              alt={`${booking.ritualType} ritual POV for ${customerName} - Full Size`}
              className="max-w-full max-h-full object-contain rounded-lg"
              style={{
                imageRendering: 'auto',
                filter: 'sepia(0.15) contrast(1.05) brightness(0.9) blur(0.5px) saturate(0.85)',
                maxHeight: 'calc(100vh - 2rem)',
                maxWidth: 'calc(100vw - 2rem)'
              }}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </>
  );
}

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
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Get customer name from profile
  const customerName = (user as any)?.firstName || "Page";

  // Fetch real bookings from database
  const { data: bookings = [], isLoading, refetch } = useQuery({
    queryKey: ["/api/rituals/my"],
  }) as { data: any[], isLoading: boolean, refetch: () => void };

  const handleRefresh = () => {
    refetch(); // Refresh booking data
    setRefreshTrigger(prev => prev + 1); // Trigger image refresh
  };

  // Add some demo bookings if none exist for demo purposes
  const demoBookings = bookings.length === 0 ? mockBookings : [];
  const allBookings = [...bookings, ...demoBookings];

  const filteredBookings = allBookings.filter(booking => {
    if (filter === "delivered") return booking.deliveryStatus === "delivered";
    if (filter === "upcoming") return booking.status === "upcoming";
    return true;
  });

  // Show loading state
  if (isLoading && bookings.length === 0) {
    return (
      <AppShell>
        <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
          <div className="max-w-md mx-auto px-4 py-6 space-y-6">
            <div className="text-center">
              <h1 className="text-2xl font-serif text-center mb-2">Evidence Feed</h1>
              <p className="text-sm text-muted-foreground text-center">Loading your bookings...</p>
            </div>
            
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="h-4 bg-muted rounded w-3/4"></div>
                      <div className="h-3 bg-muted rounded w-1/2"></div>
                      <div className="h-32 bg-muted rounded"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
        <BottomNav />
      </AppShell>
    );
  }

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
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              className="text-xs"
              data-testid="button-refresh"
            >
              🔄 Refresh
            </Button>
            <Badge variant="secondary" className="text-xs">
              {filteredBookings.length} bookings
            </Badge>
          </div>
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
                        <PreGeneratedRitualImage booking={booking} customerName={customerName} refreshTrigger={refreshTrigger} />
                        <p className="text-xs text-muted-foreground">
                          ✨ Your personalized ritual with mystical energy channeled specifically for {customerName}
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