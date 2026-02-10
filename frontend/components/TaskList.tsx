"use client";

import { useCallback, useEffect, useState } from "react";
import type { DashboardState } from "@/lib/types";
import {
  getTasks,
  createTask,
  toggleTask,
  updateTask,
  deleteTask,
} from "@/lib/api";
import TaskItem from "./TaskItem";
import TaskForm from "./TaskForm";

export default function TaskList() {
  const [state, setState] = useState<DashboardState>({ status: "loading" });

  const fetchTasks = useCallback(async () => {
    try {
      const tasks = await getTasks();
      if (tasks.length === 0) {
        setState({ status: "empty" });
      } else {
        setState({ status: "loaded", tasks });
      }
    } catch (err) {
      setState({
        status: "error",
        message: err instanceof Error ? err.message : "Failed to load tasks",
      });
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreate = async (data: { title: string; description?: string }) => {
    await createTask(data);
    await fetchTasks();
  };

  const handleToggle = async (taskId: string) => {
    await toggleTask(taskId);
    await fetchTasks();
  };

  const handleEdit = async (
    taskId: string,
    data: { title: string; description?: string }
  ) => {
    await updateTask(taskId, data);
    await fetchTasks();
  };

  const handleDelete = async (taskId: string) => {
    await deleteTask(taskId);
    await fetchTasks();
  };

  if (state.status === "loading") {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 dark:border-blue-400" />
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{state.message}</p>
        <button
          onClick={() => {
            setState({ status: "loading" });
            fetchTasks();
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 dark:hover:bg-blue-500 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  if (state.status === "empty") {
    return (
      <div>
        <TaskForm onCreate={handleCreate} />
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400 text-lg">
            No tasks yet &mdash; create your first task!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <TaskForm onCreate={handleCreate} />
      <div className="space-y-3">
        {state.tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggle={handleToggle}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  );
}
