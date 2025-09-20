import { Check, Clock } from "lucide-react";

interface EvidenceCardProps {
  evidence: {
    id: string;
    day: number;
    title: string;
    description?: string;
    imageUrl?: string;
    nonce: string;
    verified: boolean;
    submittedAt: string;
  };
  isPending?: boolean;
}

export function EvidenceCard({ evidence, isPending = false }: EvidenceCardProps) {
  return (
    <div className="bg-card rounded-xl p-4 border border-border">
      <div className="flex items-start space-x-3">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
          isPending 
            ? "bg-primary/20" 
            : evidence.verified 
              ? "bg-trust/20" 
              : "bg-muted/20"
        }`}>
          {isPending ? (
            <Clock className="w-5 h-5 text-primary" />
          ) : evidence.verified ? (
            <Check className="w-5 h-5 text-trust" />
          ) : (
            <Clock className="w-5 h-5 text-muted-foreground" />
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-medium text-sm" data-testid={`text-title-${evidence.id}`}>
              Day {evidence.day} - {evidence.title}
            </h4>
            <span className="text-xs text-muted-foreground">
              {isPending ? "Pending" : new Date(evidence.submittedAt).toLocaleDateString()}
            </span>
          </div>
          
          {evidence.imageUrl ? (
            <img 
              src={evidence.imageUrl} 
              alt={evidence.title}
              className="w-full h-32 object-cover rounded-lg"
              data-testid={`img-evidence-${evidence.id}`}
            />
          ) : isPending ? (
            <div className="bg-muted/50 border-2 border-dashed border-border rounded-lg h-32 flex items-center justify-center">
              <div className="text-center">
                <Clock className="w-8 h-8 text-muted-foreground mb-2 mx-auto" />
                <p className="text-sm text-muted-foreground">Evidence pending upload</p>
              </div>
            </div>
          ) : null}
          
          {evidence.verified && (
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-trust rounded-full"></div>
                <span className="text-xs text-trust">VERIFIED</span>
              </div>
              <span className="text-xs text-muted-foreground">
                Nonce: #{evidence.nonce.substring(0, 6)}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
