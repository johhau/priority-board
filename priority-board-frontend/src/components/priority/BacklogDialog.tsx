import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Plus, Package, Filter, X } from "lucide-react";
import { Task, TaskForm, Team } from "@/types/priority";
import { TaskCard } from "./TaskCard";
import { TaskDialog } from "./TaskDialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useUpdateTask } from "@/hooks/useApi";

interface BacklogDialogProps {
  isOpen: boolean;
  onClose: () => void;
  backlogTasks: Task[];
  teams: Team[];
  onCreateTask: (taskData: TaskForm) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
}

export const BacklogDialog = ({
  isOpen,
  onClose,
  backlogTasks,
  teams,
  onCreateTask,
  onEditTask,
  onDeleteTask
}: BacklogDialogProps) => {
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [assigningTaskId, setAssigningTaskId] = useState<string | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<"high" | "medium" | "low" | "all">("all");

  const updateTaskMutation = useUpdateTask();

  const handleCreateNewTask = () => {
    setEditingTask(null);
    setIsTaskDialogOpen(true);
  };

  const handleEditBacklogTask = (task: Task) => {
    setEditingTask(task);
    setIsTaskDialogOpen(true);
  };

  const handleSaveTask = (taskData: TaskForm) => {
    if (editingTask) {
      // Update existing task
      updateTaskMutation.mutate({
        id: editingTask.id,
        ...taskData
      });
    } else {
      // Create new task in backlog (no teamId)
      onCreateTask(taskData);
    }
    setEditingTask(null);
    setIsTaskDialogOpen(false);
  };

  const handleDeleteTask = () => {
    if (editingTask) {
      onDeleteTask(editingTask.id);
      setEditingTask(null);
      setIsTaskDialogOpen(false);
    }
  };

  const handleAssignToTeam = (taskId: string, teamId: string) => {
    const task = backlogTasks.find(t => t.id === taskId);
    if (!task) return;

    // Get max order for the target team
    const teamTasks = backlogTasks.filter(t => t.teamId === teamId);
    const maxOrder = Math.max(...teamTasks.map(t => t.order), -1);

    updateTaskMutation.mutate({
      id: taskId,
      teamId,
      order: maxOrder + 1
    });
    setAssigningTaskId(null);
  };

  const filteredBacklogTasks = priorityFilter === "all" 
    ? backlogTasks 
    : backlogTasks.filter(task => task.priority === priorityFilter);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "destructive";
      case "medium": return "default";
      case "low": return "secondary";
      default: return "default";
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Backlog
            </DialogTitle>
            <DialogDescription>
              Manage tasks that are not yet assigned to any team. Create new tasks or assign existing ones.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-sm text-muted-foreground">
                Tasks in the backlog are not assigned to any team
              </p>
              <Button onClick={handleCreateNewTask} className="gap-2">
                <Plus className="h-4 w-4" />
                New Task
              </Button>
            </div>

            {/* Priority Filter */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Filter by priority:</span>
              </div>
              <div className="flex gap-2">
                <Button
                  variant={priorityFilter === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPriorityFilter("all")}
                  className="h-7 px-3 text-xs"
                >
                  All ({backlogTasks.length})
                </Button>
                <Button
                  variant={priorityFilter === "high" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPriorityFilter("high")}
                  className="h-7 px-3 text-xs"
                >
                  <Badge variant="destructive" className="mr-1 h-2 w-2 p-0 rounded-full" />
                  High ({backlogTasks.filter(t => t.priority === "high").length})
                </Button>
                <Button
                  variant={priorityFilter === "medium" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPriorityFilter("medium")}
                  className="h-7 px-3 text-xs"
                >
                  <Badge variant="default" className="mr-1 h-2 w-2 p-0 rounded-full" />
                  Medium ({backlogTasks.filter(t => t.priority === "medium").length})
                </Button>
                <Button
                  variant={priorityFilter === "low" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPriorityFilter("low")}
                  className="h-7 px-3 text-xs"
                >
                  <Badge variant="secondary" className="mr-1 h-2 w-2 p-0 rounded-full" />
                  Low ({backlogTasks.filter(t => t.priority === "low").length})
                </Button>
              </div>
            </div>

            {filteredBacklogTasks.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                {priorityFilter === "all" ? (
                  <>
                    <p>No tasks in backlog</p>
                    <p className="text-sm">Create a new task or drag tasks here from teams</p>
                  </>
                ) : (
                  <>
                    <p>No {priorityFilter} priority tasks</p>
                    <p className="text-sm">Try a different priority filter or create new tasks</p>
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredBacklogTasks.map((task) => (
                  <div key={task.id} className="relative group">
                    <TaskCard 
                      task={task} 
                      onEdit={handleEditBacklogTask}
                    />
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Select
                        value=""
                        onValueChange={(teamId) => handleAssignToTeam(task.id, teamId)}
                      >
                        <SelectTrigger className="w-32 h-8 text-xs">
                          <SelectValue placeholder="Assign to..." />
                        </SelectTrigger>
                        <SelectContent>
                          {teams.map((team) => (
                            <SelectItem key={team.id} value={team.id}>
                              {team.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <TaskDialog
        isOpen={isTaskDialogOpen}
        onClose={() => {
          setIsTaskDialogOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        onDelete={editingTask ? handleDeleteTask : undefined}
        task={editingTask}
      />
    </>
  );
};