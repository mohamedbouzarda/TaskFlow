
type StatsCardsProps = {
  totalTasks: number;
  inProgressTasks: number;
  completedTasks: number;
};

export default function StatsCards({
  totalTasks,
  inProgressTasks,
  completedTasks,
}: StatsCardsProps) {
  // Calculate completion percentage
  const completionRate =
    totalTasks === 0
      ? 0
      : Math.round((completedTasks / totalTasks) * 100);

  const stats = [
    {
      title: "Total Tasks",
      value: totalTasks,
      icon: "📋",
      color: "text-blue-400",
      border: "border-blue-500/20",
    },
    {
      title: "In Progress",
      value: inProgressTasks,
      icon: "⚡",
      color: "text-amber-400",
      border: "border-amber-500/20",
    },
    {
      title: "Completed",
      value: completedTasks,
      icon: "✓",
      color: "text-emerald-400",
      border: "border-emerald-500/20",
    },
  ];

  return (
    <section className="mb-8 space-y-5">
      {/* Statistics cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className={`rounded-2xl border ${stat.border} bg-slate-900 p-6 shadow-lg transition duration-200 hover:-translate-y-1 hover:shadow-xl`}
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-400">
                {stat.title}
              </p>

              <span className={`text-2xl ${stat.color}`}>
                {stat.icon}
              </span>
            </div>

            <p className="mt-5 text-4xl font-bold tracking-tight text-white">
              {stat.value}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Tasks overview
            </p>
          </div>
        ))}
      </div>

      {/* Completion progress */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-white">
              Overall Progress
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              Your task completion rate
            </p>
          </div>

          <span className="text-2xl font-bold text-emerald-400">
            {completionRate}%
          </span>
        </div>

        {/* Progress bar */}
        <div
          className="h-3 w-full overflow-hidden rounded-full bg-slate-800"
          role="progressbar"
          aria-valuenow={completionRate}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Task completion rate"
        >
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${completionRate}%` }}
          />
        </div>

        <div className="mt-3 flex justify-between text-xs text-slate-500">
          <span>{completedTasks} completed</span>
          <span>{totalTasks} total tasks</span>
        </div>
      </div>
    </section>
  );
}
