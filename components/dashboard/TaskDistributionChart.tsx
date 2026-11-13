
"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

type TaskDistributionChartProps = {
  todoTasks: number;
  inProgressTasks: number;
  completedTasks: number;
};

const COLORS = ["#64748b", "#f59e0b", "#10b981"];

export default function TaskDistributionChart({
  todoTasks,
  inProgressTasks,
  completedTasks,
}: TaskDistributionChartProps) {
  const data = [
    { name: "To do", value: todoTasks },
    { name: "In progress", value: inProgressTasks },
    { name: "Completed", value: completedTasks },
  ];

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg">
      <h3 className="mb-2 text-lg font-semibold text-white">
        Task Distribution
      </h3>

      <p className="mb-4 text-sm text-slate-400">
        Overview of your task statuses
      </p>

      {data.every((item) => item.value === 0) ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-500">
          No tasks available yet.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={95}
              innerRadius={55}
              paddingAngle={3}
            >
              {data.map((entry, index) => (
                <Cell
                  key={entry.name}
                  fill={COLORS[index]}
                />
              ))}
            </Pie>

            <Tooltip
              contentStyle={{
                backgroundColor: "#0f172a",
                border: "1px solid #334155",
                borderRadius: "8px",
                color: "#ffffff",
              }}
            />

            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
