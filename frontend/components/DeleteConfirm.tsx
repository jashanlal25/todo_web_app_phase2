"use client";

import { useState } from "react";

interface DeleteConfirmProps {
  taskTitle: string;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}

export default function DeleteConfirm({
  taskTitle,
  onConfirm,
  onCancel,
}: DeleteConfirmProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setIsDeleting(true);
    setError(null);

    try {
      await onConfirm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete task");
      setIsDeleting(false);
    }
  };

  return (
    <div className="mt-2 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-md">
      <p className="text-sm text-red-800 dark:text-red-300 mb-3">
        Are you sure you want to delete &ldquo;{taskTitle}&rdquo;?
      </p>
      {error && (
        <div className="text-sm text-red-600 dark:text-red-400 mb-2">{error}</div>
      )}
      <div className="flex gap-2">
        <button
          onClick={handleConfirm}
          disabled={isDeleting}
          className="px-3 py-1 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isDeleting ? "Deleting..." : "Confirm"}
        </button>
        <button
          onClick={onCancel}
          disabled={isDeleting}
          className="px-3 py-1 text-sm bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
