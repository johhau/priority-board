export interface Task {
  id: string;
  title: string;
  why: string;
  dependencies: string[];
  estimatedWeeks: number;
  teamId: string | null;
  order: number;
  priority: 'high' | 'medium' | 'low';
  createdAt: Date;
  updatedAt: Date;
}

export interface Team {
  id: string;
  name: string;
  color: string;
  members: string[];
  order: number;
  createdAt: Date;
}

export interface TaskForm {
  title: string;
  why: string;
  dependencies: string[];
  estimatedWeeks: number;
  priority: 'high' | 'medium' | 'low';
}