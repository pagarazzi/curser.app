import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { KPIBadge } from "./KPIBadge";

interface PractitionerCardProps {
  practitioner: {
    id: string;
    displayName: string;
    tradition: string;
    yearsExperience: number;
    rating: string;
    onTimePercentage: string;
    evidenceCompleteness: string;
    clientActionRate: string;
    upliftPercentage: string;
    bio?: string;
    verified: boolean;
    lineageVerified: boolean;
  };
  isTopMatch?: boolean;
  onViewProfile: (id: string) => void;
  onRequestProposal: (id: string) => void;
}

export function PractitionerCard({ 
  practitioner, 
  isTopMatch = false, 
  onViewProfile, 
  onRequestProposal 
}: PractitionerCardProps) {
  return (
    <div className={`bg-card rounded-xl p-4 border ${
      isTopMatch ? "border-2 border-primary shadow-neon" : "border-border"
    }`}>
      <div className="flex items-start space-x-3">
        {/* Avatar placeholder - using initials */}
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-lg">
          {practitioner.displayName.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h3 className="font-serif font-semibold" data-testid={`text-name-${practitioner.id}`}>
              {practitioner.displayName}
            </h3>
            {practitioner.verified && (
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-trust rounded-full"></div>
                <span className="text-xs text-trust font-medium">VERIFIED</span>
              </div>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {practitioner.tradition} • {practitioner.yearsExperience} years
          </p>
          <div className="flex items-center space-x-3 mt-2">
            <div className="flex items-center space-x-1">
              <Star className="w-3 h-3 text-trust fill-current" />
              <span className="text-sm font-medium" data-testid={`text-rating-${practitioner.id}`}>
                {Number(practitioner.rating).toFixed(1)}
              </span>
            </div>
            <div className="text-xs text-muted-foreground">
              {Number(practitioner.onTimePercentage).toFixed(0)}% On-time
            </div>
          </div>
        </div>
      </div>
      
      {practitioner.bio && (
        <div className="mt-3">
          <p className="text-sm text-foreground">{practitioner.bio}</p>
        </div>
      )}

      {/* KPI Badges */}
      <div className="flex flex-wrap gap-2 mt-3">
        <KPIBadge 
          type="evidence" 
          value={Number(practitioner.evidenceCompleteness)} 
          icon="📸"
        />
        <KPIBadge 
          type="action" 
          value={Number(practitioner.clientActionRate)} 
          icon="🎯"
        />
        {Number(practitioner.upliftPercentage) > 0 && (
          <KPIBadge 
            type="uplift" 
            value={Number(practitioner.upliftPercentage)} 
            icon="📈"
          />
        )}
      </div>

      <div className="flex space-x-2 mt-4">
        <Button 
          className="flex-1 bg-primary text-primary-foreground py-2 rounded-lg text-sm font-medium"
          onClick={() => onViewProfile(practitioner.id)}
          data-testid={`button-view-profile-${practitioner.id}`}
        >
          View Profile
        </Button>
        <Button 
          variant="secondary"
          className="flex-1 py-2 rounded-lg text-sm font-medium"
          onClick={() => onRequestProposal(practitioner.id)}
          data-testid={`button-request-proposal-${practitioner.id}`}
        >
          Request Proposal
        </Button>
      </div>
    </div>
  );
}
