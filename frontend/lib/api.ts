import type { CreateTaskInput, Task, UpdateTaskInput } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function getAuthToken(): Promise<string | null> {
  try {
    const res = await fetch("/api/auth/get-session", {
      credentials: "include",
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.session?.token || null;
  } catch {
    return null;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = await getAuthToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error("Unable to connect to server");
  }

  if (res.status === 401) {
    if (typeof window !== "undefined") {
      window.location.href = "/login?message=session-expired";
    }
    throw new Error("Not authenticated");
  }

  if (res.status === 404) {
    throw new Error("Task not found");
  }

  if (res.status === 422) {
    const data = await res.json();
    const detail = data.detail;
    if (Array.isArray(detail)) {
      throw new Error(detail.map((d: { msg: string }) => d.msg).join(", "));
    }
    throw new Error(typeof detail === "string" ? detail : "Validation error");
  }

  if (res.status === 204) {
    return undefined as T;
  }

  if (!res.ok) {
    throw new Error("Something went wrong");
  }

  return res.json();
}

export async function getTasks(): Promise<Task[]> {
  const data = await apiFetch<{ tasks: Task[] }>("/api/v1/tasks");
  return data.tasks;
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  return apiFetch<Task>("/api/v1/tasks", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateTask(
  taskId: string,
  input: UpdateTaskInput
): Promise<Task> {
  return apiFetch<Task>(`/api/v1/tasks/${taskId}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export async function toggleTask(taskId: string): Promise<Task> {
  return apiFetch<Task>(`/api/v1/tasks/${taskId}/toggle`, {
    method: "PATCH",
  });
}

export async function deleteTask(taskId: string): Promise<void> {
  await apiFetch<void>(`/api/v1/tasks/${taskId}`, {
    method: "DELETE",
  });
}
