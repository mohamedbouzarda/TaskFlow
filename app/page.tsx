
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
import TaskCalendar from "../components/dashboard/TaskCalendar";

import type { Task, TaskPriority, TaskStatus } from "../types/task";

import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
} from "../lib/api";

import { getToken, removeToken } from "../lib/auth";

type DashboardView = "overview" | "tasks" | "calendar" | "settings";

export default function Home() {
  const router = useRouter();

  const [activeView, setActiveView] =
    useState<DashboardView>("overview");

  // Task state
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [selectedPriority, setSelectedPriority] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  const tasksPerPage = 5;

  // Delete state
  const [taskToDelete, setTaskToDelete] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  // Loading and error state
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [updateError, setUpdateError] = useState("");

  // Deadline date state
  const [todayString, setTodayString] = useState("");
  const [nextWeekString, setNextWeekString] = useState("");

  // Calculate dates after rendering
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
        console.error("Error loading tasks:", error);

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
      console.error("Error deleting task:", error);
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
      console.error("Error updating task status:", error);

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

      return updatedTask;
    } catch (error) {
      console.error("Error updating task:", error);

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

  // Upcoming tasks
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

  // Sort tasks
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

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(Math.max(totalPages, 1));
    }
  }, [currentPage, totalPages]);

  const startIndex = (safeCurrentPage - 1) * tasksPerPage;
  const endIndex = startIndex + tasksPerPage;

  const paginatedTasks = sortedTasks.slice(startIndex, endIndex);

  // Navigation items
  const navigationItems: {
    id: DashboardView;
    label: string;
    icon: string;
  }[] = [
    { id: "overview", label: "Overview", icon: "▦" },
    { id: "tasks", label: "My Tasks", icon: "☷" },
    { id: "calendar", label: "Calendar", icon: "▣" },
    { id: "settings", label: "Settings", icon: "⚙" },
  ];

  const pageTitles: Record<DashboardView, string> = {
    overview: "Overview",
    tasks: "My Tasks",
    calendar: "Calendar",
    settings: "Settings",
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white md:flex">

      {/* Sidebar */}
      <aside className="flex w-full shrink-0 flex-col border-b border-slate-800 bg-slate-900 p-5 md:min-h-screen md:w-64 md:border-b-0 md:border-r">

        {/* Logo */}
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white">
            T
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-wide">
              TASKFLOW
            </h1>
            <p className="text-xs text-slate-500">
              Workspace
            </p>
          </div>
        </div>

        {/* Navigation */}
        <div>
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Workspace
          </p>

          <nav className="grid grid-cols-2 gap-2 md:grid-cols-1">
            {navigationItems.map((item) => {
              const isActive = activeView === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-600/15 text-blue-400"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <span className="w-5 text-center text-lg">
                    {item.icon}
                  </span>

                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Logout */}
        <div className="mt-6 md:mt-auto">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <span className="w-5 text-center text-lg">↪</span>
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">

        {/* Page header */}
        <header className="mb-8">
          <p className="text-sm font-medium text-blue-400">
            WORKSPACE
          </p>

          <h2 className="mt-2 text-3xl font-bold tracking-tight">
            {pageTitles[activeView]}
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            {activeView === "overview" &&
              "Here's what's happening with your tasks today."}

            {activeView === "tasks" &&
              "Create, organize and manage all your tasks."}

            {activeView === "calendar" &&
              "Keep track of your deadlines and schedule."}

            {activeView === "settings" &&
              "Manage your workspace preferences."}
          </p>
        </header>

        {/* Loading and general error */}
        {!isLoaded && (
          <div className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-4 text-sm text-slate-400">
            Loading your workspace...
          </div>
        )}

        {loadError && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
          >
            {loadError}
          </div>
        )}

        {/* OVERVIEW */}
        {activeView === "overview" && (
          <div className="space-y-8">

            <StatsCards
              totalTasks={totalTasks}
              inProgressTasks={inProgressTasks}
              completedTasks={completedTasks}
            />

            <div className="grid gap-6 lg:grid-cols-2">
              <TaskDistributionChart
                todoTasks={todoTasks}
                inProgressTasks={inProgressTasks}
                completedTasks={completedTasks}
              />

              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <h3 className="text-lg font-semibold text-white">
                  Quick Summary
                </h3>

                <p className="mt-1 text-sm text-slate-400">
                  A snapshot of your current workload.
                </p>

                <div className="mt-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">
                      To do
                    </span>
                    <span className="font-semibold text-white">
                      {todoTasks}
                    </span>
                  </div>

                  <div className="h-px bg-slate-800" />

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">
                      In progress
                    </span>
                    <span className="font-semibold text-amber-400">
                      {inProgressTasks}
                    </span>
                  </div>

                  <div className="h-px bg-slate-800" />

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">
                      Completed
                    </span>
                    <span className="font-semibold text-emerald-400">
                      {completedTasks}
                    </span>
                  </div>

                  <div className="h-px bg-slate-800" />

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">
                      Overdue
                    </span>
                    <span className="font-semibold text-red-400">
                      {overdueTasks.length}
                    </span>
                  </div>

                  <div className="h-px bg-slate-800" />

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">
                      Due in 7 days
                    </span>
                    <span className="font-semibold text-blue-400">
                      {upcomingTasks.length}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveView("tasks")}
                  className="mt-7 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
                >
                  View all tasks →
                </button>
              </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
              <OverdueTasks tasks={overdueTasks} />
              <UpcomingTasks tasks={upcomingTasks} />
            </div>
          </div>
        )}

        {/* MY TASKS */}
        {activeView === "tasks" && (
          <section>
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

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-white">
                All Tasks
              </h3>

              <span className="text-sm text-slate-400">
                {sortedTasks.length} tasks found
              </span>
            </div>

            <TaskList
              tasks={paginatedTasks}
              onDeleteTask={handleDeleteTask}
              onUpdateStatus={handleUpdateStatus}
              onUpdateTask={handleUpdateTask}
            />

            {/* Pagination */}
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
        )}

        {/* CALENDAR */}
        {activeView === "calendar" && (
          <section>
            <TaskCalendar tasks={tasks} />
          </section>
        )}

        {/* SETTINGS */}
        {activeView === "settings" && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800 text-2xl">
                ⚙
              </div>

              <div>
                <h3 className="font-semibold text-white">
                  Workspace Settings
                </h3>

                <p className="text-sm text-slate-400">
                  Settings and preferences
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-dashed border-slate-700 p-6 text-center">
              <p className="font-medium text-slate-300">
                Settings are coming soon.
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Account preferences and workspace customization will be
                available here in a future update.
              </p>
            </div>
          </section>
        )}
      </main>

      {/* Delete confirmation modal */}
      {taskToDelete !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-white">
              Delete task?
            </h2>

            <p className="mt-3 text-sm text-slate-400">
              Are you sure you want to delete this task? This action
              cannot be undone.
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
    </div>
  );
}
