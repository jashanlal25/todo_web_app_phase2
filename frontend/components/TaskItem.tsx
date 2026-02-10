"use client";

import { useState } from "react";
import type { Task } from "@/lib/types";
import DeleteConfirm from "./DeleteConfirm";

interface TaskItemProps {
  task: Task;
  onToggle: (taskId: string) => Promise<void>;
  onEdit: (taskId: string, data: { title: string; description?: string }) => Promise<void>;
  onDelete: (taskId: string) => Promise<void>;
}

export default function TaskItem({ task, onToggle, onEdit, onDelete }: TaskItemProps) {
  const [mode, setMode] = useState<"view" | "editing">("view");
  const [isToggling, setIsToggling] = useState(false);
  const [optimisticCompleted, setOptimisticCompleted] = useState<boolean | null>(null);
  const [toggleError, setToggleError] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const isCompleted = optimisticCompleted ?? task.is_completed;

  const handleToggle = async () => {
    if (isToggling) return;
    setIsToggling(true);
    setToggleError(null);
    setOptimisticCompleted(!task.is_completed);

    try {
      await onToggle(task.id);
      setOptimisticCompleted(null);
    } catch (err) {
      setOptimisticCompleted(null);
      setToggleError(err instanceof Error ? err.message : "Failed to toggle task");
    } finally {
      setIsToggling(false);
    }
  };

  const handleEditStart = () => {
    setMode("editing");
    setEditTitle(task.title);
    setEditDescription(task.description || "");
    setEditError(null);
  };

  const handleEditCancel = () => {
    setMode("view");
    setEditError(null);
  };

  const handleEditSave = async () => {
    const trimmedTitle = editTitle.trim();

    if (!trimmedTitle) {
      setEditError("Title is required");
      return;
    }
    if (trimmedTitle.length > 255) {
      setEditError("Title must be 255 characters or fewer");
      return;
    }
    if (editDescription.length > 2000) {
      setEditError("Description must be 2000 characters or fewer");
      return;
    }

    setIsSaving(true);
    setEditError(null);

    try {
      await onEdit(task.id, {
        title: trimmedTitle,
        description: editDescription.trim() || undefined,
      });
      setMode("view");
    } catch (err) {
      setEditError(err instanceof Error ? err.message : "Failed to update task");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    await onDelete(task.id);
  };

  if (mode === "editing") {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-blue-200 dark:border-blue-800 p-4">
        <div className="space-y-3">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Task title"
          />
          <textarea
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            placeholder="Description (optional)"
          />
          {editError && (
            <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-md p-2">
              {editError}
            </div>
          )}
          <div className="flex gap-2">
            <button
              onClick={handleEditSave}
              disabled={isSaving}
              className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSaving ? "Saving..." : "Save"}
            </button>
            <button
              onClick={handleEditCancel}
              className="px-3 py-1 text-sm bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
      <div className="flex items-start gap-3">
        <button
          onClick={handleToggle}
          disabled={isToggling}
          className="mt-1 flex-shrink-0 w-5 h-5 rounded border-2 border-gray-300 dark:border-gray-600 flex items-center justify-center hover:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          aria-label={isCompleted ? "Mark as pending" : "Mark as completed"}
        >
          {isCompleted && (
            <svg className="w-3 h-3 text-blue-600 dark:text-blue-400" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
          )}
        </button>

        <div className="flex-grow min-w-0">
          <h3 className={`font-medium ${isCompleted ? "line-through text-gray-400 dark:text-gray-500" : "text-gray-900 dark:text-gray-100"}`}>
            {task.title}
          </h3>
          {task.description && (
            <p className={`text-sm mt-1 ${isCompleted ? "line-through text-gray-300 dark:text-gray-600" : "text-gray-600 dark:text-gray-400"}`}>
              {task.description}
            </p>
          )}
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
            {new Date(task.created_at).toLocaleDateString()}
          </p>
        </div>

        <div className="flex gap-1 flex-shrink-0">
          <button
            onClick={handleEditStart}
            className="px-2 py-1 text-xs text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition-colors"
          >
            Edit
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="px-2 py-1 text-xs text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors"
          >
            Delete
          </button>
        </div>
      </div>

      {toggleError && (
        <div className="mt-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-md p-2">
          {toggleError}
        </div>
      )}

      {showDeleteConfirm && (
        <DeleteConfirm
          taskTitle={task.title}
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}
    </div>
  );
}
