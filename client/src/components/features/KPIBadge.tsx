interface KPIBadgeProps {
  type: "evidence" | "action" | "uplift" | "trust";
  value: number;
  icon: string;
}

export function KPIBadge({ type, value, icon }: KPIBadgeProps) {
  const getColorClass = () => {
    switch (type) {
      case "evidence":
        return "bg-trust/20 text-trust";
      case "action":
        return "bg-primary/20 text-primary";
      case "uplift":
        return "bg-accent/20 text-accent";
      case "trust":
        return "bg-trust/20 text-trust";
      default:
        return "bg-muted/20 text-muted-foreground";
    }
  };

  const formatValue = () => {
    switch (type) {
      case "uplift":
        return `+${value.toFixed(0)}% Uplift`;
      case "evidence":
        return `${value.toFixed(0)}% Evidence`;
      case "action":
        return `${value.toFixed(0)}% Client Action Rate`;
      default:
        return `${value.toFixed(0)}%`;
    }
  };

  return (
    <div className={`${getColorClass()} px-2 py-1 rounded-full text-xs font-medium`}>
      {icon} {formatValue()}
    </div>
  );
}
