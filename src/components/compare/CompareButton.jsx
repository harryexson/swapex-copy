import React from "react";
import { Button } from "@/components/ui/button";
import { GitCompare, Check } from "lucide-react";
import { useCompare } from "./CompareContext";
import { toast } from "sonner";

export default function CompareButton({ vehicle, variant = "outline", size = "sm", showLabel = true }) {
  const { addToCompare, removeFromCompare, isInCompare, compareCount } = useCompare();
  const inCompare = isInCompare(vehicle.id);

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (inCompare) {
      removeFromCompare(vehicle.id);
      toast.success("Removed from comparison");
    } else {
      if (compareCount >= 4) {
        toast.error("Maximum 4 vehicles can be compared at once");
        return;
      }
      const added = addToCompare(vehicle);
      if (added) {
        toast.success("Added to comparison");
      }
    }
  };

  return (
    <Button
      variant={inCompare ? "default" : variant}
      size={size}
      onClick={handleClick}
      className={inCompare ? "bg-blue-600 hover:bg-blue-700" : ""}
    >
      {inCompare ? (
        <>
          <Check className="w-4 h-4" />
          {showLabel && <span className="ml-1">Comparing</span>}
        </>
      ) : (
        <>
          <GitCompare className="w-4 h-4" />
          {showLabel && <span className="ml-1">Compare</span>}
        </>
      )}
    </Button>
  );
}