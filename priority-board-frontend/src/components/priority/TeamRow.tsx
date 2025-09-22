import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Plus, MoreHorizontal, Users } from "lucide-react";
import { TaskCard } from "./TaskCard";
import { Team, Task } from "@/types/priority";
import { cn } from "@/lib/utils";
import { useSortable, SortableContext, horizontalListSortingStrategy } from "@dnd-kit/sortable";
import { useDroppable, useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

interface TeamRowProps {
  team: Team;
  tasks: Task[];
  onAddTask: (teamId: string) => void;
  onEditTask: (task: Task) => void;
  onEditTeam: (team: Team) => void;
  onMoveMember?: (memberId: string, fromTeamId: string, toTeamId: string) => void;
}

export const TeamRow = ({ team, tasks, onAddTask, onEditTask, onEditTeam, onMoveMember }: TeamRowProps) => {
  const {
    setNodeRef: dropRef,
    isOver,
  } = useDroppable({
    id: `team-${team.id}`,
    data: {
      type: "team",
      teamId: team.id,
    },
  });

  const {
    setNodeRef: headerDropRef,
    isOver: isHeaderOver,
  } = useDroppable({
    id: `team-header-${team.id}`,
    data: {
      type: "team",
      teamId: team.id,
    },
  });

  const sortedTasks = tasks
    .filter(task => task.teamId === team.id)
    .sort((a, b) => a.order - b.order);

  return (
    <div className="border-b border-border last:border-b-0">
      {/* Team Header */}
      <div 
        ref={headerDropRef}
        className={cn(
          "flex items-center justify-between p-4 text-white shadow-header transition-all duration-200",
          isHeaderOver && "ring-2 ring-white/50 bg-opacity-90"
        )}
        style={{ backgroundColor: team.color }}
      >
        <div className="flex items-center gap-3">
          <div 
            className="w-3 h-3 rounded-full bg-team-foreground/20"
            style={{ backgroundColor: team.color }}
          />
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            <h3 className="font-semibold">{team.name}</h3>
          </div>
          <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
            {sortedTasks.length} tasks
          </Badge>
          {/* Team Members */}
          {team.members && team.members.length > 0 && (
            <div className="flex items-center gap-2 ml-4">
              <span className="text-xs text-white/80">Members:</span>
              <div className="flex items-center gap-1">
                {team.members.map((member, index) => (
                  <DraggableMember 
                    key={`${team.id}-${member}-${index}`}
                    member={member}
                    teamId={team.id}
                    onMoveMember={onMoveMember}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onAddTask(team.id)}
            className="text-white hover:bg-white/10"
          >
            <Plus className="h-4 w-4 mr-1" />
            Add Task
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEditTeam(team)}
            className="text-white hover:bg-white/10"
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Tasks Timeline */}
      <div 
        ref={dropRef}
        className={cn(
          "min-h-[120px] p-4 bg-gradient-board relative overflow-x-auto",
          isOver && "bg-timeline-grid/50"
        )}
      >
        {/* Timeline grid background */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="h-full bg-timeline-grid bg-opacity-30" 
               style={{
                 backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 79px, hsl(var(--timeline-grid)) 80px)'
               }} 
          />
        </div>

        {/* Tasks */}
        <div className="flex items-center gap-3 relative z-10">
          {sortedTasks.length > 0 ? (
            <SortableContext items={sortedTasks.map(t => t.id)} strategy={horizontalListSortingStrategy}>
              {sortedTasks.map((task) => (
                <TaskCardDraggable 
                  key={task.id} 
                  task={task} 
                  onEdit={onEditTask}
                />
              ))}
            </SortableContext>
          ) : (
            <div className="text-center text-muted-foreground py-8 w-full">
              <p className="text-sm">No tasks assigned to this team yet</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onAddTask(team.id)}
                className="mt-2"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add First Task
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Draggable member component
const DraggableMember = ({ 
  member, 
  teamId, 
  onMoveMember 
}: { 
  member: string; 
  teamId: string; 
  onMoveMember?: (memberId: string, fromTeamId: string, toTeamId: string) => void;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: `member-${teamId}-${member}`,
    data: {
      type: "member",
      member,
      teamId,
    },
  });

  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "cursor-grab active:cursor-grabbing",
        isDragging && "opacity-50"
      )}
    >
      <Badge 
        variant="secondary" 
        className="bg-white/20 text-white border-white/30 text-xs hover:bg-white/30 transition-colors"
      >
        {member}
      </Badge>
    </div>
  );
};

// Separate component for draggable task cards
const TaskCardDraggable = ({ task, onEdit }: { task: Task; onEdit: (task: Task) => void }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: "task",
      task,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
    >
      <TaskCard task={task} onEdit={onEdit} isDragging={isDragging} />
    </div>
  );
};