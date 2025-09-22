import { useDroppable } from "@dnd-kit/core";
import { Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface TrashDropZoneProps {
  isOver?: boolean;
}

export const TrashDropZone = ({ isOver }: TrashDropZoneProps) => {
  const { setNodeRef } = useDroppable({
    id: "trash-zone",
    data: {
      type: "trash",
    },
  });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50",
        "flex items-center justify-center",
        "w-20 h-20 rounded-full",
        "bg-destructive/10 border-2 border-dashed border-destructive/30",
        "transition-all duration-200 ease-in-out",
        "hover:bg-destructive/20 hover:border-destructive/50",
        "hover:scale-110",
        isOver && "bg-destructive/30 border-destructive scale-125 shadow-lg"
      )}
    >
      <Trash2 
        className={cn(
          "h-8 w-8 text-destructive/60 transition-colors duration-200",
          isOver && "text-destructive"
        )} 
      />
    </div>
  );
};