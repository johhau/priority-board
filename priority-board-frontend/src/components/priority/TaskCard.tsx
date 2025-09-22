import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit2, Clock, AlertTriangle } from "lucide-react";
import { Task } from "@/types/priority";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  isDragging?: boolean;
}

export const TaskCard = ({ task, onEdit, isDragging }: TaskCardProps) => {
  // Calculate width based on estimated weeks (minimum 120px, 80px per week)
  const cardWidth = Math.max(120, task.estimatedWeeks * 60);

  const priorityColor = {
    high: "task-high",
    medium: "task-medium",
    low: "task-low",
  }[task.priority];

  return (
    <Card
      className={cn(
        "p-3 cursor-grab bg-task-background border-task-border shadow-task transition-smooth hover:shadow-lg",
        "relative overflow-hidden group",
        isDragging && "opacity-50 rotate-2 scale-105"
      )}
      style={{ width: `${cardWidth}px`, minWidth: "120px" }}
    >
      {/* Priority indicator bar */}
      <div
        className={cn("absolute top-0 left-0 right-0 h-1 bg-task-high", {
          "bg-task-high": task.priority === "high",
          "bg-task-medium": task.priority === "medium",
          "bg-task-low": task.priority === "low",
        })}
      />

      <div className="space-y-2">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-sm text-card-foreground line-clamp-2 flex-1">
            {task.title}
          </h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(task);
            }}
            className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-smooth"
          >
            <Edit2 className="h-3 w-3" />
          </Button>
        </div>

        {/* Why section */}
        <p className="text-xs text-muted-foreground line-clamp-2">{task.why}</p>

        {/* Dependencies */}
        {task.dependencies.length > 0 && (
          <div className="space-y-1">
            <div className="flex items-center gap-1">
              <AlertTriangle className="h-3 w-3 text-orange-500" />
              <span className="text-xs text-card-foreground font-medium">
                Dependencies:
              </span>
            </div>
            <div className="pl-4 space-y-1">
              {task.dependencies.map((dep, index) => (
                <div key={index} className="text-xs text-card-foreground">
                  • {dep}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">
              {task.estimatedWeeks}w
            </span>
          </div>
          <Badge
            variant="secondary"
            className={cn("text-xs capitalize", {
              "bg-task-high/10 text-task-high border-task-high/20":
                task.priority === "high",
              "bg-task-medium/10 text-task-medium border-task-medium/20":
                task.priority === "medium",
              "bg-task-low/10 text-task-low border-task-low/20":
                task.priority === "low",
            })}
          >
            {task.priority}
          </Badge>
        </div>
      </div>
    </Card>
  );
};
