
"use client";

import { useState } from "react";
import { TaskPriority, TaskStatus } from "../../types/task";

type TaskFormProps = {
  onAddTask: (
    title: string,
    status: TaskStatus,
    dueDate: string,
    priority: TaskPriority
  ) => void;
};

export default function TaskForm({ onAddTask }: TaskFormProps) {
  const [newTitle, setNewTitle] = useState("");
  const [newStatus, setNewStatus] = useState<TaskStatus>("À faire");
  const [newDueDate, setNewDueDate] = useState("");
  const [newPriority, setNewPriority] = useState<TaskPriority>("Moyenne");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedTitle = newTitle.trim();

    if (trimmedTitle === "" || isSubmitting) {
      return;
    }

    setSubmitError("");
    setIsSubmitting(true);

    try {
      await onAddTask(
        trimmedTitle,
        newStatus,
        newDueDate,
        newPriority
      );

      setNewTitle("");
      setNewStatus("À faire");
      setNewDueDate("");
      setNewPriority("Moyenne");
    } catch (error) {
      console.error("Erreur lors de l'ajout de la tâche :", error);
      setSubmitError(
        "Impossible d'enregistrer la tâche. Vérifiez la connexion au serveur et réessayez."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

  const labelClass = "mb-2 block text-sm font-medium text-slate-300";

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg"
    >
      <div className="mb-6">
        <h3 className="text-xl font-bold text-white">
          Create a new task
        </h3>
        <p className="mt-1 text-sm text-slate-400">
          Add a task and organize your work.
        </p>
      </div>

      <div className="mb-5">
        <label htmlFor="task-title" className={labelClass}>
          Task title
        </label>

        <input
          id="task-title"
          required
          type="text"
          value={newTitle}
          onChange={(event) => setNewTitle(event.target.value)}
          placeholder="What needs to be done?"
          className={inputClass}
        />
      </div>

      <div className="mb-5 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="task-date" className={labelClass}>
            Due date
          </label>

          <input
            id="task-date"
            required
            type="date"
            value={newDueDate}
            onChange={(event) => setNewDueDate(event.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="task-priority" className={labelClass}>
            Priority
          </label>

          <select
            id="task-priority"
            value={newPriority}
            onChange={(event) =>
              setNewPriority(event.target.value as TaskPriority)
            }
            className={inputClass}
          >
            <option value="Basse">Low</option>
            <option value="Moyenne">Medium</option>
            <option value="Haute">High</option>
          </select>
        </div>
      </div>

      <div className="mb-6">
        <label htmlFor="task-status" className={labelClass}>
          Status
        </label>

        <select
          id="task-status"
          value={newStatus}
          onChange={(event) =>
            setNewStatus(event.target.value as TaskStatus)
          }
          className={inputClass}
        >
          <option value="À faire">To do</option>
          <option value="En cours">In progress</option>
          <option value="Terminée">Completed</option>
        </select>
      </div>

      {submitError && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"
        >
          {submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {isSubmitting ? "Adding task..." : "+ Add task"}
      </button>
    </form>
  );
}
