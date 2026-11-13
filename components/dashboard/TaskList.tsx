
"use client";

import { useState } from "react";
import { Task, TaskStatus } from "../../types/task";

type TaskListProps = {
  tasks: Task[];
  onDeleteTask: (taskId: number) => void;
  onUpdateStatus: (taskId: number, newStatus: TaskStatus) => void;
  onUpdateTask: (
    taskId: number,
    updates: Pick<Task, "title" | "dueDate">
  ) => Promise<Task>;
};

export default function TaskList({
  tasks,
  onDeleteTask,
  onUpdateStatus,
  onUpdateTask,
}: TaskListProps) {
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [editedTitle, setEditedTitle] = useState("");
  const [editedDueDate, setEditedDueDate] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<number | null>(null);
  const [savingTaskId, setSavingTaskId] = useState<number | null>(null);
  const [saveError, setSaveError] = useState("");

  async function handleDelete(taskId: number) {
    setDeletingId(taskId);

    try {
      await onDeleteTask(taskId);
    } catch (error) {
      console.error("Error deleting task:", error);
    } finally {
      setDeletingId(null);
    }
  }

  async function handleSave(taskId: number) {
    const trimmedTitle = editedTitle.trim();

    if (trimmedTitle === "") {
      setSaveError("Task title cannot be empty.");
      return;
    }

    setSavingTaskId(taskId);
    setSaveError("");

    try {
      await onUpdateTask(taskId, {
        title: trimmedTitle,
        dueDate: editedDueDate,
      });

      setEditingTaskId(null);
    } catch (error) {
      console.error("Error updating task:", error);
      setSaveError("Unable to save changes. Please try again.");
    } finally {
      setSavingTaskId(null);
    }
  }

  async function handleStatusChange(
    taskId: number,
    newStatus: TaskStatus
  ) {
    setUpdatingStatusId(taskId);

    try {
      await onUpdateStatus(taskId, newStatus);
    } catch (error) {
      console.error("Error updating task status:", error);
    } finally {
      setUpdatingStatusId(null);
    }
  }

  function getStatusStyle(status: TaskStatus) {
    switch (status) {
      case "À faire":
        return "bg-slate-700/60 text-slate-300 border-slate-600";
      case "En cours":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "Terminée":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    }
  }

  function getPriorityStyle(priority: string) {
    switch (priority) {
      case "Haute":
        return "bg-red-500/10 text-red-400 border-red-500/20";
      case "Moyenne":
        return "bg-orange-500/10 text-orange-400 border-orange-500/20";
      default:
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

  return (
    <div className="space-y-4">
      {tasks.length > 0 ? (
        tasks.map((task) => {
          const isOverdue =
            task.dueDate < new Date().toISOString().split("T")[0] &&
            task.status !== "Terminée";

          return (
            <div
              key={task.id}
              className="rounded-xl border border-slate-800 bg-slate-900 p-5 shadow-md transition duration-200 hover:border-slate-700 hover:shadow-lg"
            >
              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                {/* Task information */}
                <div className="min-w-0 flex-1">
                  {editingTaskId === task.id ? (
                    <div className="mb-3 space-y-3">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-400">
                          Task title
                        </label>
                        <input
                          type="text"
                          value={editedTitle}
                          onChange={(event) => {
                            setEditedTitle(event.target.value);
                            setSaveError("");
                          }}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-400">
                          Due date
                        </label>
                        <input
                          type="date"
                          value={editedDueDate ?? ""}
                          onChange={(event) => {
                            setEditedDueDate(event.target.value);
                            setSaveError("");
                          }}
                          className={inputClass}
                        />
                      </div>

                      {saveError && (
                        <p
                          role="alert"
                          className="text-sm text-red-400"
                        >
                          {saveError}
                        </p>
                      )}
                    </div>
                  ) : (
                    <>
                      <h3 className="break-words text-base font-semibold text-white">
                        {task.title}
                      </h3>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-medium ${getPriorityStyle(
                            task.priority
                          )}`}
                        >
                          {task.priority === "Haute"
                            ? "High priority"
                            : task.priority === "Moyenne"
                            ? "Medium priority"
                            : "Low priority"}
                        </span>

                        {task.dueDate && (
                          <span className="text-xs text-slate-400">
                            Due:{" "}
                            {new Date(
                              task.dueDate + "T00:00:00"
                            ).toLocaleDateString("en-GB")}
                          </span>
                        )}

                        {isOverdue && (
                          <span className="rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1 text-xs font-medium text-red-400">
                            Overdue
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* Task actions */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-slate-500">Status</span>

                    <select
                      value={task.status}
                      onChange={(event) =>
                        handleStatusChange(
                          task.id,
                          event.target.value as TaskStatus
                        )
                      }
                      disabled={updatingStatusId === task.id}
                      aria-label="Update task status"
                      className={`rounded-lg border px-3 py-2 text-sm font-medium outline-none transition disabled:cursor-not-allowed disabled:opacity-50 ${getStatusStyle(
                        task.status
                      )}`}
                    >
                      <option value="À faire">To do</option>
                      <option value="En cours">In progress</option>
                      <option value="Terminée">Completed</option>
                    </select>

                    {updatingStatusId === task.id && (
                      <span className="text-xs text-blue-400">
                        Updating...
                      </span>
                    )}
                  </div>

                  {editingTaskId === task.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleSave(task.id)}
                        disabled={savingTaskId === task.id}
                        className="self-end rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {savingTaskId === task.id ? "Saving..." : "Save"}
                      </button>

                      <button
                        type="button"
                        disabled={savingTaskId === task.id}
                        onClick={() => {
                          setEditingTaskId(null);
                          setEditedTitle("");
                          setEditedDueDate("");
                          setSaveError("");
                        }}
                        className="self-end rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditedTitle(task.title);
                        setEditedDueDate(task.dueDate);
                        setSaveError("");
                        setEditingTaskId(task.id);
                      }}
                      className="self-end rounded-lg bg-blue-600/10 px-3 py-2 text-sm font-medium text-blue-400 transition hover:bg-blue-600/20"
                    >
                      Edit
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDelete(task.id)}
                    disabled={deletingId === task.id}
                    className="self-end rounded-lg bg-red-500/10 px-3 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingId === task.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            </div>
          );
        })
      ) : (
        <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/50 px-6 py-12 text-center">
          <p className="text-3xl">📋</p>
          <h3 className="mt-3 font-semibold text-white">
            No tasks found
          </h3>
          <p className="mt-1 text-sm text-slate-400">
            Create your first task to get started.
          </p>
        </div>
      )}
    </div>
  );
}
