import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '@/services/api';
import { Team, Task } from '@/types/priority';
import { toast } from '@/components/ui/use-toast';

export const useTeams = () => {
  return useQuery({
    queryKey: ['teams'],
    queryFn: apiService.getTeams,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useTasks = () => {
  return useQuery({
    queryKey: ['tasks'],
    queryFn: apiService.getTasks,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useCreateTeam = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: apiService.createTeam,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      toast({ title: 'Team created successfully' });
    },
    onError: () => {
      toast({ title: 'Failed to create team', variant: 'destructive' });
    },
  });
};

export const useUpdateTeam = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, ...team }: { id: string } & Partial<Team>) =>
      apiService.updateTeam(id, team),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      toast({ title: 'Team updated successfully' });
    },
    onError: () => {
      toast({ title: 'Failed to update team', variant: 'destructive' });
    },
  });
};

export const useDeleteTeam = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: apiService.deleteTeam,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast({ title: 'Team deleted successfully' });
    },
    onError: () => {
      toast({ title: 'Failed to delete team', variant: 'destructive' });
    },
  });
};

export const useCreateTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: apiService.createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast({ title: 'Task created successfully' });
    },
    onError: () => {
      toast({ title: 'Failed to create task', variant: 'destructive' });
    },
  });
};

export const useUpdateTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, ...task }: { id: string } & Partial<Task>) =>
      apiService.updateTask(id, task),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast({ title: 'Task updated successfully' });
    },
    onError: () => {
      toast({ title: 'Failed to update task', variant: 'destructive' });
    },
  });
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: apiService.deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast({ title: 'Task deleted successfully' });
    },
    onError: () => {
      toast({ title: 'Failed to delete task', variant: 'destructive' });
    },
  });
};

export const useUpdateTaskOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ taskId, newOrder, newTeamId }: { taskId: string; newOrder: number; newTeamId?: string }) =>
      apiService.updateTaskOrder(taskId, newOrder, newTeamId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
    onError: () => {
      toast({ title: 'Failed to update task order', variant: 'destructive' });
    },
  });
};

export const useUpdateTeamOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ teamId, newOrder }: { teamId: string; newOrder: number }) =>
      apiService.updateTeamOrder(teamId, newOrder),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
    },
    onError: () => {
      toast({ title: 'Failed to update team order', variant: 'destructive' });
    },
  });
};