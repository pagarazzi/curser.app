import { Home, Search, Camera, Star, User } from "lucide-react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export function BottomNav() {
  const [location, setLocation] = useLocation();

  const navItems = [
    { path: "/", icon: Home, label: "Home" },
    { path: "/matches", icon: Search, label: "Find" },
    { path: "/evidence-feed", icon: Camera, label: "Evidence" },
    { path: "/action-tracker", icon: Star, label: "Progress" },
    { path: "/practitioner-dashboard", icon: User, label: "Profile" },
  ];

  return (
    <>
      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card/80 backdrop-blur-lg border-t border-border">
        <div className="max-w-md mx-auto px-4 py-2">
          <div className="flex justify-around">
            {navItems.map((item) => (
              <Button
                key={item.path}
                variant="ghost"
                size="sm"
                onClick={() => setLocation(item.path)}
                className={`flex flex-col items-center py-2 px-3 rounded-lg transition-colors ${
                  location === item.path 
                    ? "text-primary" 
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                <item.icon className="w-4 h-4 mb-1" />
                <span className="text-xs">{item.label}</span>
              </Button>
            ))}
          </div>
        </div>
      </nav>

      {/* Padding for bottom navigation */}
      <div className="h-20"></div>
    </>
  );
}
