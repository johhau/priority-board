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
import { Badge } from "@/components/ui/badge";
import { X, Plus } from "lucide-react";
import { Team } from "@/types/priority";

interface TeamDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (teamData: { name: string; color: string; members: string[] }) => void;
  onDelete?: () => void;
  team?: Team | null;
}

const teamColors = [
  "#3B82F6", // Blue
  "#10B981", // Green  
  "#F59E0B", // Amber
  "#EF4444", // Red
  "#8B5CF6", // Purple
  "#06B6D4", // Cyan
  "#F97316", // Orange
  "#84CC16", // Lime
];

export const TeamDialog = ({ isOpen, onClose, onSave, onDelete, team }: TeamDialogProps) => {
  const [formData, setFormData] = useState({
    name: "",
    color: teamColors[0],
    members: [] as string[],
  });
  const [newMember, setNewMember] = useState("");

  useEffect(() => {
    if (team) {
      setFormData({
        name: team.name,
        color: team.color,
        members: team.members || [],
      });
    } else {
      setFormData({
        name: "",
        color: teamColors[0],
        members: [],
      });
    }
    setNewMember("");
  }, [team]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    
    onSave(formData);
    onClose();
  };

  const addMember = () => {
    if (newMember.trim() && !formData.members.includes(newMember.trim())) {
      setFormData(prev => ({
        ...prev,
        members: [...prev.members, newMember.trim()]
      }));
      setNewMember("");
    }
  };

  const removeMember = (memberToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      members: prev.members.filter(member => member !== memberToRemove)
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {team ? "Edit Team" : "Create New Team"}
          </DialogTitle>
          <DialogDescription>
            {team ? "Modify the team information below." : "Set up a new team with members and color."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Team Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Team Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Enter team name..."
              required
            />
          </div>

          {/* Team Color */}
          <div className="space-y-2">
            <Label>Team Color</Label>
            <div className="flex gap-2 flex-wrap">
              {teamColors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, color }))}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    formData.color === color 
                      ? "border-foreground scale-110" 
                      : "border-border hover:scale-105"
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          {/* Team Members */}
          <div className="space-y-2">
            <Label>Team Members</Label>
            <div className="flex gap-2">
              <Input
                value={newMember}
                onChange={(e) => setNewMember(e.target.value)}
                placeholder="Add team member..."
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addMember())}
              />
              <Button type="button" onClick={addMember} size="sm" disabled={!newMember.trim()}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {formData.members.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {formData.members.map((member, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {member}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 ml-1 hover:bg-destructive hover:text-destructive-foreground"
                      onClick={() => removeMember(member)}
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
              {team && onDelete && (
                <Button 
                  type="button" 
                  variant="destructive" 
                  onClick={() => {
                    onDelete();
                    onClose();
                  }}
                >
                  Delete Team
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={!formData.name.trim()}>
                {team ? "Update Team" : "Create Team"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};