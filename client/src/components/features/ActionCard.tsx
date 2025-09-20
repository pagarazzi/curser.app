import { Check, Clock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ActionCardProps {
  action: {
    id: string;
    title: string;
    description?: string;
    completed: boolean;
    xpReward: number;
    dueDate?: string;
    completedAt?: string;
  };
  onComplete?: (id: string) => void;
}

export function ActionCard({ action, onComplete }: ActionCardProps) {
  const isOverdue = action.dueDate && new Date(action.dueDate) < new Date() && !action.completed;
  const isDueToday = action.dueDate && 
    new Date(action.dueDate).toDateString() === new Date().toDateString() && 
    !action.completed;

  return (
    <div className={`flex items-center justify-between p-3 rounded-lg border ${
      action.completed 
        ? "bg-muted/50 border-border" 
        : isDueToday 
          ? "bg-primary/10 border-primary" 
          : isOverdue 
            ? "bg-destructive/10 border-destructive"
            : "bg-muted/30 border-border"
    }`}>
      <div className="flex items-center space-x-3">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
          action.completed 
            ? "bg-trust/20" 
            : isDueToday 
              ? "bg-primary/20 pulse-mystical" 
              : "bg-muted"
        }`}>
          {action.completed ? (
            <Check className="w-4 h-4 text-trust" />
          ) : isDueToday ? (
            <Sparkles className="w-4 h-4 text-primary" />
          ) : (
            <Clock className="w-4 h-4 text-muted-foreground" />
          )}
        </div>
        <div>
          <p className={`text-sm font-medium ${
            action.completed ? "text-muted-foreground" : "text-foreground"
          }`} data-testid={`text-action-title-${action.id}`}>
            {action.title}
          </p>
          {action.completed && action.completedAt ? (
            <p className="text-xs text-muted-foreground">
              Completed at {new Date(action.completedAt).toLocaleTimeString()}
            </p>
          ) : action.dueDate ? (
            <p className={`text-xs ${
              isOverdue ? "text-destructive" : "text-muted-foreground"
            }`}>
              Due {isDueToday ? "today" : new Date(action.dueDate).toLocaleDateString()}
            </p>
          ) : null}
        </div>
      </div>
      <div className="flex items-center space-x-2">
        {action.completed ? (
          <div className="text-trust text-xs font-bold">+{action.xpReward} XP</div>
        ) : isDueToday ? (
          <Button 
            size="sm"
            className="bg-primary text-primary-foreground px-3 py-1 rounded-lg text-xs font-medium"
            onClick={() => onComplete?.(action.id)}
            data-testid={`button-complete-action-${action.id}`}
          >
            Do Now
          </Button>
        ) : (
          <div className="text-muted-foreground text-xs">+{action.xpReward} XP</div>
        )}
      </div>
    </div>
  );
}
