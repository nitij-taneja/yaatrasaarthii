import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import type { AIRole } from "@shared/schema";

interface RoleSelectorProps {
  value: AIRole;
  onValueChange: (value: AIRole) => void;
}

const roles: { id: AIRole; emoji: string; name: string; description: string }[] = [
  {
    id: "travel_companion",
    emoji: "",
    name: "Travel Companion",
    description: "Friendly guide for your journey",
  },
  {
    id: "cultural_expert",
    emoji: "",
    name: "Cultural Expert",
    description: "Deep knowledge of traditions",
  },
  {
    id: "spiritual_guide",
    emoji: "",
    name: "Spiritual Guide",
    description: "Wisdom for inner peace",
  },
  {
    id: "eco_advocate",
    emoji: "",
    name: "Eco Advocate",
    description: "Sustainable travel tips",
  },
  {
    id: "travel_planner",
    emoji: "",
    name: "Travel Planner",
    description: "Logistics and itineraries",
  },
];

export function RoleSelector({ value, onValueChange }: RoleSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {roles.map((role) => (
        <Card
          key={role.id}
          onClick={() => onValueChange(role.id)}
          className={cn(
            "cursor-pointer p-3 transition-all hover-elevate",
            value === role.id && "ring-2 ring-primary bg-accent"
          )}
          data-testid={`card-role-${role.id}`}
        >
          <div className="flex items-center gap-2">
            <span className="text-xl">{role.emoji}</span>
            <div>
              <p className="text-sm font-medium">{role.name}</p>
              <p className="text-xs text-muted-foreground hidden sm:block">{role.description}</p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
