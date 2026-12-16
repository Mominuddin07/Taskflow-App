// Hand-written to match supabase/migrations/0001_tasks.sql.
// Regenerate with: npx supabase gen types typescript --project-id <ref> > src/lib/database.types.ts
export type TaskPriority = "low" | "medium" | "high";

export type Database = {
  public: {
    Tables: {
      tasks: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          notes: string | null;
          priority: TaskPriority;
          due_date: string | null;
          is_complete: boolean;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          title: string;
          notes?: string | null;
          priority?: TaskPriority;
          due_date?: string | null;
          is_complete?: boolean;
        };
        Update: {
          title?: string;
          notes?: string | null;
          priority?: TaskPriority;
          due_date?: string | null;
          is_complete?: boolean;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: { task_priority: TaskPriority };
    CompositeTypes: Record<string, never>;
  };
};

export type Task = Database["public"]["Tables"]["tasks"]["Row"];
