import { X } from "lucide-react";
import { Button } from "./button";

export function ClearButton({ onClick, label }) {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onClick}
      className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground"
    >
      <X className="h-3 w-3 mr-1" />
      {label}
    </Button>
  );
} 