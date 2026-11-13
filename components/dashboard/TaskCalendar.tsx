
"use client";

import { useEffect, useState } from "react";
import type { Task } from "../../types/task";

type TaskCalendarProps = {
  tasks: Task[];
};

export default function TaskCalendar({ tasks }: TaskCalendarProps) {
  const [currentDate, setCurrentDate] = useState<Date | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useEffect(() => {
    setCurrentDate(new Date());
  }, []);

  // Wait until the current date has been initialized.
  if (!currentDate) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <p className="text-slate-400">Loading calendar...</p>
      </div>
    );
  }

  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  const daysInMonth = new Date(
    currentYear,
    currentMonth + 1,
    0
  ).getDate();

  const firstDayOfMonth = new Date(
    currentYear,
    currentMonth,
    1
  ).getDay();

  const days = Array.from(
    { length: daysInMonth },
    (_, index) => index + 1
  );

  const today = new Date();

  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const selectedDateTasks = tasks.filter((task) => {
    return task.dueDate?.slice(0, 10) === selectedDate;
  });

  function goToPreviousMonth() {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  }

  function goToNextMonth() {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={goToPreviousMonth}
          className="rounded-lg border border-slate-700 px-3 py-2 text-white hover:bg-slate-800"
        >
          ←
        </button>

        <h2 className="text-xl font-semibold text-white">
          {currentDate.toLocaleString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </h2>

        <button
          onClick={goToNextMonth}
          className="rounded-lg border border-slate-700 px-3 py-2 text-white hover:bg-slate-800"
        >
          →
        </button>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
          (day) => (
            <div
              key={day}
              className="py-2 text-center text-sm font-medium text-slate-400"
            >
              {day}
            </div>
          )
        )}

        {Array.from({ length: firstDayOfMonth }).map((_, index) => (
          <div key={`empty-${index}`} />
        ))}

        {days.map((day) => {
          const dateString = [
            currentYear,
            String(currentMonth + 1).padStart(2, "0"),
            String(day).padStart(2, "0"),
          ].join("-");

          const isToday = dateString === todayString;

          const dayTasks = tasks.filter((task) => {
            return task.dueDate?.slice(0, 10) === dateString;
          });

          return (
            <div
              key={day}
              onClick={() => setSelectedDate(dateString)}
              className={`flex min-h-24 cursor-pointer flex-col items-center rounded-lg border p-2 text-sm text-white transition ${
                selectedDate === dateString
                  ? "border-purple-500 bg-purple-500/10"
                  : isToday
                    ? "border-blue-500 bg-blue-500/10"
                    : "border-slate-800 hover:bg-slate-800"
              }`}
            >
              <div className="flex flex-col items-center gap-1">
                <span>{day}</span>

                {dayTasks.map((task) => (
                  <span
                    key={task.id}
                    className={`w-full truncate rounded px-1 py-0.5 text-xs ${
                      task.status === "Terminée"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : task.status === "En cours"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-slate-500/20 text-slate-300"
                    }`}
                  >
                    {task.title}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {selectedDate && (
        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950 p-5">
          <h3 className="mb-4 text-lg font-semibold text-white">
            Tasks for {selectedDate}
          </h3>

          {selectedDateTasks.length === 0 ? (
            <p className="text-sm text-slate-400">
              No tasks scheduled for this date.
            </p>
          ) : (
            <div className="space-y-3">
              {selectedDateTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between rounded-lg border border-slate-800 p-3"
                >
                  <span className="text-sm text-white">
                    {task.title}
                  </span>

                  <span className="text-xs text-slate-400">
                    {task.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
