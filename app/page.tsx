
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import StatsCards from "../components/dashboard/StatsCards";
import TaskDistributionChart from "../components/dashboard/TaskDistributionChart";
import TaskForm from "../components/dashboard/TaskForm";
import TaskList from "../components/dashboard/TaskList";
import TaskFilters from "../components/dashboard/TaskFilters";
import OverdueTasks from "../components/dashboard/OverdueTasks";
import UpcomingTasks from "../components/dashboard/UpcomingTasks";

import type { Task, TaskPriority, TaskStatus } from "../types/task";

import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
} from "../lib/api";

import { getToken, removeToken } from "../lib/auth";
import TaskCalendar from "../components/dashboard/TaskCalendar";

export default function Home() {
  const router = useRouter();

  // State
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [selectedPriority, setSelectedPriority] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  const tasksPerPage = 5;

  const [taskToDelete, setTaskToDelete] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [updateError, setUpdateError] = useState("");

  // Deadline date state
  const [todayString, setTodayString] = useState("");
  const [nextWeekString, setNextWeekString] = useState("");

  // Calculate dates after the component renders
  useEffect(() => {
    const today = new Date();

    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    function formatDate(date: Date) {
      return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");
    }

    setTodayString(formatDate(today));
    setNextWeekString(formatDate(nextWeek));
  }, []);

  // Logout
  function handleLogout() {
    removeToken();
    router.replace("/login");
  }

  // Load tasks
  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }

    async function loadTasks() {
      try {
        const data = await getTasks();
        setTasks(data);
        setLoadError("");
      } catch (error) {
        console.error("Erreur lors du chargement des tâches :", error);

        setLoadError(
          "Unable to load tasks. Please check that the backend server is running."
        );
      } finally {
        setIsLoaded(true);
      }
    }

    loadTasks();
  }, []);

  // Reset pagination when filters or sorting change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedStatus, selectedPriority, sortBy]);

  // Add task
  async function handleAddTask(
    title: string,
    status: TaskStatus,
    dueDate: string,
    priority: TaskPriority
  ) {
    const newTask = await createTask(
      title,
      status,
      dueDate,
      priority
    );

    setTasks((currentTasks) => [...currentTasks, newTask]);
  }

  // Open delete modal
  function handleDeleteTask(taskId: number) {
    setDeleteError("");
    setTaskToDelete(taskId);
  }

  // Confirm deletion
  async function confirmDeleteTask() {
    if (taskToDelete === null || isDeleting) return;

    const taskId = taskToDelete;
    setIsDeleting(true);

    try {
      await deleteTask(taskId);

      setTasks((currentTasks) =>
        currentTasks.filter((task) => task.id !== taskId)
      );

      setTaskToDelete(null);
    } catch (error) {
      console.error("Erreur lors de la suppression :", error);
      setDeleteError("Unable to delete the task. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  // Update task status
  async function handleUpdateStatus(
    taskId: number,
    newStatus: TaskStatus
  ) {
    try {
      setUpdateError("");

      const updatedTask = await updateTask(taskId, {
        status: newStatus,
      });

      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === taskId ? updatedTask : task
        )
      );
    } catch (error) {
      console.error("Erreur lors de la modification du statut :", error);

      setUpdateError(
        "Unable to update the task status. Please try again."
      );

      throw error;
    }
  }

  // Update task details
  async function handleUpdateTask(
    taskId: number,
    updates: Pick<Task, "title" | "dueDate">
  ) {
    try {
      setUpdateError("");

      const updatedTask = await updateTask(taskId, updates);

      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === taskId ? updatedTask : task
        )
      );
    } catch (error) {
      console.error(
        "Erreur lors de la modification de la tâche :",
        error
      );

      setUpdateError(
        "Unable to update the task. Please try again."
      );

      throw error;
    }
  }

  // Statistics
  const totalTasks = tasks.length;

  const todoTasks = tasks.filter(
    (task) => task.status === "À faire"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "En cours"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Terminée"
  ).length;

  // Overdue tasks
  const overdueTasks = tasks.filter((task) => {
    const dueDate = task.dueDate?.slice(0, 10);

    return (
      todayString !== "" &&
      dueDate !== undefined &&
      dueDate < todayString &&
      task.status !== "Terminée"
    );
  });

  // Upcoming tasks (within the next 7 days)
  const upcomingTasks = tasks.filter((task) => {
    const dueDate = task.dueDate?.slice(0, 10);

    return (
      todayString !== "" &&
      nextWeekString !== "" &&
      dueDate !== undefined &&
      dueDate >= todayString &&
      dueDate <= nextWeekString &&
      task.status !== "Terminée"
    );
  });

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      selectedStatus === "ALL" || task.status === selectedStatus;

    const matchesPriority =
      selectedPriority === "ALL" ||
      task.priority === selectedPriority;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Sort filtered tasks
  const priorityOrder: Record<string, number> = {
    Haute: 3,
    Moyenne: 2,
    Basse: 1,
  };

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    switch (sortBy) {
      case "oldest":
        return a.id - b.id;

      case "dueDate":
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);

      case "priority":
        return (
          (priorityOrder[b.priority] ?? 0) -
          (priorityOrder[a.priority] ?? 0)
        );

      case "newest":
      default:
        return b.id - a.id;
    }
  });

  // Pagination
  const totalPages = Math.ceil(sortedTasks.length / tasksPerPage);

  const safeCurrentPage = Math.min(
    currentPage,
    Math.max(totalPages, 1)
  );

  // Correct the current page if tasks are deleted
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(Math.max(totalPages, 1));
    }
  }, [currentPage, totalPages]);

  const startIndex = (safeCurrentPage - 1) * tasksPerPage;
  const endIndex = startIndex + tasksPerPage;

  const paginatedTasks = sortedTasks.slice(startIndex, endIndex);

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white sm:p-8">
      {/* Header */}
      <header className="mb-8 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-400">
            TASKFLOW
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Dashboard
          </h1>

          <p className="mt-2 text-slate-400">
            Manage your projects and tasks.
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-500"
        >
          Logout
        </button>
      </header>

      {/* Statistics cards and progress */}
      <StatsCards
        totalTasks={totalTasks}
        inProgressTasks={inProgressTasks}
        completedTasks={completedTasks}
      />

      {/* Task distribution chart */}
      <div className="mb-8">
        <TaskDistributionChart
          todoTasks={todoTasks}
          inProgressTasks={inProgressTasks}
          completedTasks={completedTasks}
        />
      </div>

      <TaskCalendar tasks={tasks} />

      {/* Deadline management */}
      <OverdueTasks tasks={overdueTasks} />

      <UpcomingTasks tasks={upcomingTasks} />

      {/* Tasks section */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg">
        <h2 className="mb-4 text-xl font-semibold">
          My Tasks
        </h2>

        {loadError && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"
          >
            {loadError}
          </p>
        )}

        {!isLoaded && (
          <p className="mb-4 text-sm text-slate-400">
            Loading tasks...
          </p>
        )}

        <TaskForm onAddTask={handleAddTask} />

        <TaskFilters
          search={search}
          onSearchChange={setSearch}
          selectedStatus={selectedStatus}
          onStatusChange={setSelectedStatus}
          selectedPriority={selectedPriority}
          onPriorityChange={setSelectedPriority}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />

        {updateError && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"
          >
            {updateError}
          </p>
        )}

        <TaskList
          tasks={paginatedTasks}
          onDeleteTask={handleDeleteTask}
          onUpdateStatus={handleUpdateStatus}
          onUpdateTask={handleUpdateTask}
        />

        {/* Pagination controls */}
        {sortedTasks.length > 0 && (
          <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-5 sm:flex-row">
            <p className="text-sm text-slate-400">
              Showing {startIndex + 1}–
              {Math.min(endIndex, sortedTasks.length)} of{" "}
              {sortedTasks.length} tasks
            </p>

            {totalPages > 1 && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.max(page - 1, 1))
                  }
                  disabled={safeCurrentPage === 1}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="text-sm font-medium text-white">
                  Page {safeCurrentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.min(page + 1, totalPages)
                    )
                  }
                  disabled={safeCurrentPage === totalPages}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Delete confirmation modal */}
      {taskToDelete !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-white">
              Delete task?
            </h2>

            <p className="mt-3 text-sm text-slate-400">
              Are you sure you want to delete this task? This action cannot be undone.
            </p>

            {deleteError && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"
              >
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setTaskToDelete(null)}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDeleteTask}
                disabled={isDeleting}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
