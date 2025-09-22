import { useDroppable } from "@dnd-kit/core";
import { Button } from "@/components/ui/button";
import { Package } from "lucide-react";

interface BacklogButtonProps {
  taskCount: number;
  isOver: boolean;
  onClick: () => void;
}

export const BacklogButton = ({ taskCount, isOver, onClick }: BacklogButtonProps) => {
  const { setNodeRef } = useDroppable({
    id: "backlog-zone",
  });

  return (
    <Button
      ref={setNodeRef}
      variant="outline"
      onClick={onClick}
      className={`gap-2 transition-colors ${isOver ? 'bg-primary/10 border-primary' : ''}`}
    >
      <Package className="h-4 w-4" />
      Backlog ({taskCount})
    </Button>
  );
};