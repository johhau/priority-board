import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus, Settings, Users, Package } from "lucide-react";
import { TeamRow } from "./TeamRow";
import { TaskDialog } from "./TaskDialog";
import { TeamDialog } from "./TeamDialog";
import { BacklogDialog } from "./BacklogDialog";
import { BacklogButton } from "./BacklogButton";
import { Team, Task, TaskForm } from "@/types/priority";
import { useToast } from "@/hooks/use-toast";
import {
  useCreateTeam,
  useUpdateTeam,
  useDeleteTeam,
  useCreateTask,
  useUpdateTask,
  useDeleteTask,
  useUpdateTaskOrder,
} from "@/hooks/useApi";
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  closestCorners,
  pointerWithin,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import { TaskCard } from "./TaskCard";
import { TrashDropZone } from "./TrashDropZone";

interface PriorityBoardProps {
  teams: Team[];
  tasks: Task[];
}

export const PriorityBoard = ({ teams, tasks }: PriorityBoardProps) => {
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isTeamDialogOpen, setIsTeamDialogOpen] = useState(false);
  const [isBacklogDialogOpen, setIsBacklogDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<string>("");
  const [isOverTrash, setIsOverTrash] = useState(false);
  const [isOverBacklog, setIsOverBacklog] = useState(false);

  const { toast } = useToast();

  // API mutations
  const createTeamMutation = useCreateTeam();
  const updateTeamMutation = useUpdateTeam();
  const deleteTeamMutation = useDeleteTeam();
  const createTaskMutation = useCreateTask();
  const updateTaskMutation = useUpdateTask();
  const deleteTaskMutation = useDeleteTask();
  const updateTaskOrderMutation = useUpdateTaskOrder();

  console.log("Rendering PriorityBoard", { teams, tasks });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;

    if (active.data.current?.type === "task") {
      const task = tasks.find((t) => t.id === active.id);
      setActiveTask(task || null);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { over } = event;
    setIsOverTrash(over?.id === "trash-zone");
    setIsOverBacklog(over?.id === "backlog-zone");
  };

  const handleDeleteTask = () => {
    if (!editingTask) return;
    deleteTaskMutation.mutate(editingTask.id);
    setEditingTask(null);
    setIsTaskDialogOpen(false);
  };

  const handleSaveTask = (taskData: TaskForm) => {
    if (editingTask) {
      updateTaskMutation.mutate({
        id: editingTask.id,
        ...taskData,
      });
    } else {
      const maxOrder = Math.max(
        ...tasks.filter((t) => t.teamId === selectedTeamId).map((t) => t.order),
        -1
      );

      createTaskMutation.mutate({
        ...taskData,
        teamId: selectedTeamId || null,
        order: maxOrder + 1,
      });
    }

    setEditingTask(null);
    setIsTaskDialogOpen(false);
  };

  const handleCreateBacklogTask = (taskData: TaskForm) => {
    const maxOrder = Math.max(
      ...tasks.filter((t) => t.teamId === null).map((t) => t.order),
      -1
    );

    createTaskMutation.mutate({
      ...taskData,
      teamId: null,
      order: maxOrder + 1,
    });
  };

  const handleSaveTeam = (teamData: {
    name: string;
    color: string;
    members: string[];
  }) => {
    if (editingTeam) {
      updateTeamMutation.mutate({
        id: editingTeam.id,
        ...teamData,
      });
    } else {
      const maxOrder = Math.max(...teams.map((t) => t.order), -1);
      createTeamMutation.mutate({
        ...teamData,
        order: maxOrder + 1,
      });
    }

    setEditingTeam(null);
    setIsTeamDialogOpen(false);
  };

  const handleDeleteTeam = () => {
    if (!editingTeam) return;
    deleteTeamMutation.mutate(editingTeam.id);
    setEditingTeam(null);
    setIsTeamDialogOpen(false);
  };

  const handleMoveMember = (
    memberId: string,
    fromTeamId: string,
    toTeamId: string
  ) => {
    const fromTeam = teams.find((t) => t.id === fromTeamId);
    const toTeam = teams.find((t) => t.id === toTeamId);

    if (!fromTeam || !toTeam) return;

    // Remove member from source team
    updateTeamMutation.mutate({
      id: fromTeamId,
      members: fromTeam.members.filter((m) => m !== memberId),
    });

    // Add member to target team
    updateTeamMutation.mutate({
      id: toTeamId,
      members: [...toTeam.members, memberId],
    });
  };

  const handleDragEndStable = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);
    setIsOverTrash(false);
    setIsOverBacklog(false);

    if (!over || !active.data.current) return;

    const activeTaskId = String(active.id);
    const overId = String(over.id);
    const currentActiveTask = tasks.find((t) => t.id === activeTaskId);

    if (active.data.current?.type === "task" && !currentActiveTask) return;

    // Handle member drop
    if (active.data.current?.type === "member") {
      const memberId = active.data.current.member as string;
      const fromTeamId = active.data.current.teamId as string;
      let toTeamId: string | null = null;

      if (over.data.current?.type === "team" && over.data.current?.teamId) {
        toTeamId = over.data.current.teamId as string;
      } else if (
        over.data.current?.type === "task" &&
        over.data.current?.task?.teamId
      ) {
        toTeamId = over.data.current.task.teamId as string;
      }

      if (toTeamId && fromTeamId !== toTeamId) {
        handleMoveMember(memberId, fromTeamId, toTeamId);
      }
      return;
    }

    // Handle trash drop
    if (overId === "trash-zone") {
      deleteTaskMutation.mutate(activeTaskId);
      return;
    }

    // Handle backlog drop
    if (overId === "backlog-zone") {
      const maxOrder = Math.max(
        ...tasks.filter((t) => t.teamId === null).map((t) => t.order),
        -1
      );
      await updateTaskOrderMutation.mutateAsync({
        taskId: activeTaskId,
        newOrder: maxOrder + 1,
        newTeamId: null,
      });
      return;
    }

    // If we reach here, we're reordering/moving a task
    if (!currentActiveTask) return;

    // Determine target team and insertion index
    let targetTeamId: string | null = null;
    let insertionIndex: number | null = null;

    if (overId.startsWith("team-")) {
      targetTeamId = overId.replace("team-", "");
    } else {
      const overTask = tasks.find((t) => t.id === overId);
      if (overTask) {
        targetTeamId = overTask.teamId;
      }
    }

    if (targetTeamId === null) return;

    // Build source and target lists
    const sourceTeamId = currentActiveTask.teamId;

    // Tasks in target team (sorted)
    let targetTasks = tasks
      .filter((t) => t.teamId === targetTeamId)
      .sort((a, b) => a.order - b.order);

    // Remove active from its source if same as target (we'll reinsert)
    if (sourceTeamId === targetTeamId) {
      targetTasks = targetTasks.filter((t) => t.id !== activeTaskId);
    }

    // Decide insertion index
    if (overId.startsWith("team-")) {
      // Dropped on empty area of team: append to end
      insertionIndex = targetTasks.length;
    } else {
      const overTask = tasks.find((t) => t.id === overId);
      if (overTask) {
        const idx = targetTasks.findIndex((t) => t.id === overTask.id);
        insertionIndex = Math.max(0, idx);
      }
    }

    if (insertionIndex === null) return;

    // Construct new target order including the active task
    const newTargetOrder: Task[] = [
      ...targetTasks.slice(0, insertionIndex),
      { ...currentActiveTask, teamId: targetTeamId },
      ...targetTasks.slice(insertionIndex),
    ];

    // Reindex orders for target team
    const targetUpdates = newTargetOrder.map((t, index) => ({
      taskId: t.id,
      newOrder: index,
      newTeamId:
        t.id === activeTaskId && sourceTeamId !== targetTeamId
          ? targetTeamId
          : undefined,
    }));

    // If moved across teams, also reindex the source team
    let sourceUpdates: { taskId: string; newOrder: number }[] = [];
    if (sourceTeamId !== targetTeamId) {
      const remainingSource = tasks
        .filter((t) => t.teamId === sourceTeamId && t.id !== activeTaskId)
        .sort((a, b) => a.order - b.order)
        .map((t, index) => ({ taskId: t.id, newOrder: index }));
      sourceUpdates = remainingSource;
    }

    // Combine and persist all updates
    const allUpdates = [
      ...sourceUpdates.map((u) =>
        updateTaskOrderMutation.mutateAsync({
          taskId: u.taskId,
          newOrder: u.newOrder,
        })
      ),
      ...targetUpdates.map((u) =>
        updateTaskOrderMutation.mutateAsync({
          taskId: u.taskId,
          newOrder: u.newOrder,
          newTeamId: u.newTeamId,
        })
      ),
    ];

    await Promise.all(allUpdates);
  };

  const handleAddTask = (teamId: string) => {
    setSelectedTeamId(teamId);
    setEditingTask(null);
    setIsTaskDialogOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsTaskDialogOpen(true);
  };

  const handleAddTeam = () => {
    setEditingTeam(null);
    setIsTeamDialogOpen(true);
  };

  const handleEditTeam = (team: Team) => {
    setEditingTeam(team);
    setIsTeamDialogOpen(true);
  };

  const sortedTeams = [...teams].sort((a, b) => a.order - b.order);

  return (
    <div className="min-h-screen bg-gradient-board p-6">
      <DndContext
        sensors={sensors}
        collisionDetection={pointerWithin}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEndStable}
      >
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <Card className="p-6 bg-white/95 backdrop-blur-sm border-white/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Users className="h-8 w-8 text-primary" />
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    Priority Board
                  </h1>
                  <p className="text-gray-600">
                    Organize teams and tasks by priority
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <BacklogButton
                  taskCount={tasks.filter((t) => t.teamId === null).length}
                  isOver={isOverBacklog}
                  onClick={() => setIsBacklogDialogOpen(true)}
                />
                <Button onClick={handleAddTeam} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Team
                </Button>
              </div>
            </div>
          </Card>

          {/* Teams */}
          <SortableContext
            items={sortedTeams.map((t) => t.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-4">
              {sortedTeams.map((team) => (
                <TeamRow
                  key={team.id}
                  team={team}
                  tasks={tasks
                    .filter((t) => t.teamId === team.id)
                    .sort((a, b) => a.order - b.order)}
                  onAddTask={handleAddTask}
                  onEditTask={handleEditTask}
                  onEditTeam={handleEditTeam}
                  onMoveMember={handleMoveMember}
                />
              ))}
            </div>
          </SortableContext>

          <TrashDropZone isOver={isOverTrash} />
        </div>

        <DragOverlay>
          {activeTask && (
            <div className="rotate-3 opacity-90">
              <TaskCard task={activeTask} onEdit={handleEditTask} />
            </div>
          )}
        </DragOverlay>
      </DndContext>

      <TaskDialog
        isOpen={isTaskDialogOpen}
        onClose={() => {
          setIsTaskDialogOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        onDelete={editingTask ? handleDeleteTask : undefined}
        task={editingTask}
        teamId={selectedTeamId}
      />

      <TeamDialog
        isOpen={isTeamDialogOpen}
        onClose={() => {
          setIsTeamDialogOpen(false);
          setEditingTeam(null);
        }}
        onSave={handleSaveTeam}
        onDelete={editingTeam ? handleDeleteTeam : undefined}
        team={editingTeam}
      />

      <BacklogDialog
        isOpen={isBacklogDialogOpen}
        onClose={() => setIsBacklogDialogOpen(false)}
        backlogTasks={tasks
          .filter((t) => t.teamId === null)
          .sort((a, b) => a.order - b.order)}
        teams={teams}
        onCreateTask={handleCreateBacklogTask}
        onEditTask={handleEditTask}
        onDeleteTask={(taskId) => deleteTaskMutation.mutate(taskId)}
      />
    </div>
  );
};
