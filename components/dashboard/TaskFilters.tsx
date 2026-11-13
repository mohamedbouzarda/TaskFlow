
type TaskFiltersProps = {
  search: string;
  onSearchChange: (value: string) => void;
  selectedStatus: string;
  onStatusChange: (value: string) => void;
  selectedPriority: string;
  onPriorityChange: (value: string) => void;
  sortBy: string;
  onSortChange: (value: string) => void;
};

export default function TaskFilters({
  search,
  onSearchChange,
  selectedStatus,
  onStatusChange,
  selectedPriority,
  onPriorityChange,
  sortBy,
  onSortChange,
}: TaskFiltersProps) {
  const statusFilters = [
    { label: "All tasks", value: "ALL" },
    { label: "To do", value: "À faire" },
    { label: "In progress", value: "En cours" },
    { label: "Completed", value: "Terminée" },
  ];

  const priorityFilters = [
    { label: "All priorities", value: "ALL" },
    { label: "Low", value: "Basse" },
    { label: "Medium", value: "Moyenne" },
    { label: "High", value: "Haute" },
  ];

  const sortOptions = [
    { label: "Newest first", value: "newest" },
    { label: "Oldest first", value: "oldest" },
    { label: "Due date (earliest)", value: "dueDate" },
    { label: "Priority (highest)", value: "priority" },
  ];

  return (
    <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-lg">
      {/* Search */}
      <div className="relative mb-6">
        <svg
          className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <circle cx="11" cy="11" r="7" strokeWidth="2" />
          <path
            d="m16 16 4 4"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>

        <input
          type="text"
          placeholder="Search your tasks..."
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          className="w-full rounded-xl border border-slate-700 bg-slate-800 py-3 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      {/* Status filters */}
      <div className="mb-5">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Filter by status
        </p>

        <div className="flex flex-wrap gap-2">
          {statusFilters.map((status) => (
            <button
              key={status.value}
              type="button"
              onClick={() => onStatusChange(status.value)}
              className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                selectedStatus === status.value
                  ? "border-blue-500 bg-blue-600 text-white shadow-md shadow-blue-600/20"
                  : "border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600 hover:text-white"
              }`}
            >
              {status.label}
            </button>
          ))}
        </div>
      </div>

      {/* Priority filters */}
      <div className="mb-5">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Filter by priority
        </p>

        <div className="flex flex-wrap gap-2">
          {priorityFilters.map((priority) => {
            const isSelected = selectedPriority === priority.value;

            const selectedStyle =
              priority.value === "Haute"
                ? "border-red-500 bg-red-500/10 text-red-400"
                : priority.value === "Moyenne"
                ? "border-orange-500 bg-orange-500/10 text-orange-400"
                : priority.value === "Basse"
                ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                : "border-purple-500 bg-purple-600 text-white";

            return (
              <button
                key={priority.value}
                type="button"
                onClick={() => onPriorityChange(priority.value)}
                className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                  isSelected
                    ? selectedStyle
                    : "border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600 hover:text-white"
                }`}
              >
                {priority.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sorting */}
      <div>
        <label
          htmlFor="task-sort"
          className="mb-3 block text-xs font-semibold uppercase tracking-wider text-slate-500"
        >
          Sort tasks
        </label>

        <select
          id="task-sort"
          value={sortBy}
          onChange={(event) => onSortChange(event.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:max-w-xs"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
