import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, Plus, Trash2 } from "lucide-react";
import { Task, TaskForm } from "@/types/priority";

interface TaskDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (taskData: TaskForm) => void;
  onDelete?: () => void;
  task?: Task | null;
  teamId?: string;
}

export const TaskDialog = ({ isOpen, onClose, onSave, onDelete, task, teamId }: TaskDialogProps) => {
  const [formData, setFormData] = useState<TaskForm>({
    title: "",
    why: "",
    dependencies: [],
    estimatedWeeks: 1,
    priority: "medium",
  });
  
  const [newDependency, setNewDependency] = useState("");

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        why: task.why,
        dependencies: task.dependencies,
        estimatedWeeks: task.estimatedWeeks,
        priority: task.priority,
      });
    } else {
      setFormData({
        title: "",
        why: "",
        dependencies: [],
        estimatedWeeks: 1,
        priority: "medium",
      });
    }
  }, [task]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.why.trim()) return;
    
    onSave(formData);
    onClose();
  };

  const addDependency = () => {
    if (newDependency.trim() && !formData.dependencies.includes(newDependency.trim())) {
      setFormData(prev => ({
        ...prev,
        dependencies: [...prev.dependencies, newDependency.trim()]
      }));
      setNewDependency("");
    }
  };

  const removeDependency = (dependency: string) => {
    setFormData(prev => ({
      ...prev,
      dependencies: prev.dependencies.filter(d => d !== dependency)
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {task ? "Edit Task" : "Create New Task"}
          </DialogTitle>
          <DialogDescription>
            {task ? "Update the task details below." : "Fill in the details to create a new task."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Task Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Enter task title..."
              className="w-full"
              required
            />
          </div>

          {/* Why */}
          <div className="space-y-2">
            <Label htmlFor="why">Why (Purpose/Rationale) *</Label>
            <Textarea
              id="why"
              value={formData.why}
              onChange={(e) => setFormData(prev => ({ ...prev, why: e.target.value }))}
              placeholder="Explain why this task is important and what value it brings..."
              className="min-h-[100px]"
              required
            />
          </div>

          {/* Priority & Estimated Weeks */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select
                value={formData.priority}
                onValueChange={(value: "high" | "medium" | "low") => 
                  setFormData(prev => ({ ...prev, priority: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="weeks">Estimated Weeks *</Label>
              <Input
                id="weeks"
                type="number"
                min="0.5"
                step="0.5"
                value={formData.estimatedWeeks}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  estimatedWeeks: Math.max(0.5, parseFloat(e.target.value) || 1) 
                }))}
                required
              />
            </div>
          </div>

          {/* Dependencies */}
          <div className="space-y-2">
            <Label>Dependencies</Label>
            <div className="flex gap-2">
              <Input
                value={newDependency}
                onChange={(e) => setNewDependency(e.target.value)}
                placeholder="Add a dependency..."
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addDependency())}
              />
              <Button type="button" onClick={addDependency} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            
            {formData.dependencies.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.dependencies.map((dep, index) => (
                  <Badge key={index} variant="secondary" className="flex items-center gap-1">
                    {dep}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeDependency(dep)}
                      className="h-auto p-0 ml-1"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <DialogFooter className="flex justify-between">
            <div>
              {task && onDelete && (
                <Button 
                  type="button" 
                  variant="destructive" 
                  onClick={() => {
                    onDelete();
                    onClose();
                  }}
                  className="mr-auto"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Task
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={!formData.title.trim() || !formData.why.trim()}>
                {task ? "Update Task" : "Create Task"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};