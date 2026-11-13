
export type TaskStatus = "À faire" | "En cours" | "Terminée";
export type TaskPriority = "Basse" | "Moyenne" | "Haute";

export type Task = {
  id: number;
  title: string;
  status: TaskStatus;
  dueDate: string;
  priority: TaskPriority;
};
