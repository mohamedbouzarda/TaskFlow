
import { Task } from "../../types/task";

type UpcomingTasksProps = {
  tasks: Task[];
};

export default function UpcomingTasks({
  tasks,
}: UpcomingTasksProps) {
  return (
    <section className="mb-8 rounded-2xl border border-amber-500/30 bg-slate-900 p-6 shadow-lg">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">
            Upcoming Deadlines
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Tasks due within the next 7 days
          </p>
        </div>

        <span className="rounded-full bg-amber-500/10 px-3 py-1 text-sm font-semibold text-amber-400">
          {tasks.length} upcoming
        </span>
      </div>

      {tasks.length === 0 ? (
        <p className="text-sm text-emerald-400">
          No upcoming deadlines. You're all caught up!
        </p>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex flex-col justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950 p-4 sm:flex-row sm:items-center"
            >
              <div>
                <h3 className="font-medium text-white">
                  {task.title}
                </h3>

                <p className="mt-1 text-xs text-amber-400">
                  Due date: {task.dueDate?.slice(0, 10)}
                </p>
              </div>

              <span className="w-fit rounded-full bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-400">
                {task.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
