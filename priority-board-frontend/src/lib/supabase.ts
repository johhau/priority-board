import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://qpnngikfrzttztkjhmhi.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFwbm5naWtmcnp0dHp0a2pobWhpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc5MzA5NzIsImV4cCI6MjA3MzUwNjk3Mn0.4OZKn4wJxg2qIEo3TmliVwtIn3QYoyZdCi5yp3o-jAs';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types based on our schema
export interface Database {
  public: {
    Tables: {
      teams: {
        Row: {
          id: string;
          name: string;
          color: string;
          members: string[];
          order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          color: string;
          members: string[];
          order: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          color?: string;
          members?: string[];
          order?: number;
          created_at?: string;
        };
      };
      tasks: {
        Row: {
          id: string;
          title: string;
          why: string;
          dependencies: string[];
          estimated_weeks: number;
          team_id: string;
          order: number;
          priority: 'high' | 'medium' | 'low';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          why: string;
          dependencies: string[];
          estimated_weeks: number;
          team_id: string;
          order: number;
          priority: 'high' | 'medium' | 'low';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          why?: string;
          dependencies?: string[];
          estimated_weeks?: number;
          team_id?: string;
          order?: number;
          priority?: 'high' | 'medium' | 'low';
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
}