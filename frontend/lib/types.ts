export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}

export type DashboardState =
  | { status: "loading" }
  | { status: "loaded"; tasks: Task[] }
  | { status: "empty" }
  | { status: "error"; message: string };

export interface CreateTaskInput {
  title: string;
  description?: string;
}

export interface UpdateTaskInput {
  title: string;
  description?: string;
}
