
import type { Task, TaskPriority, TaskStatus } from "../types/task";
import { getToken } from "./auth";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

function getAuthHeaders() {
  const token = getToken();

  return {
    Authorization: `Bearer ${token}`,
  };
}


export async function getTasks() {
  const response = await fetch(`${API_URL}/tasks`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error('Erreur lors du chargement des tâches');
  }

  return response.json();
}

export async function createTask(
  title: string,
  status: TaskStatus,
  dueDate: string,
  priority: TaskPriority
): Promise<Task> {
  const response = await fetch(`${API_URL}/tasks`, {
    method: "POST",
  headers: {
  "Content-Type": "application/json",
  ...getAuthHeaders(),
},
    body: JSON.stringify({
      title,
      status,
      dueDate,
      priority,
    }),
  });

  if (!response.ok) {
    throw new Error("Erreur lors de la création de la tâche");
  }


  return response.json();
}
export async function deleteTask(id: number): Promise<void> {
  const response = await fetch(`${API_URL}/tasks/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error("Erreur lors de la suppression de la tâche");
  }
}



export async function updateTask(
  id: number,
  updates: Partial<Task>
): Promise<Task> {
  const response = await fetch(`${API_URL}/tasks/${id}`, {
    method: "PATCH",
headers: {
  "Content-Type": "application/json",
  ...getAuthHeaders(),
},
    body: JSON.stringify(updates),
  });

  if (!response.ok) {
    throw new Error("Erreur lors de la modification de la tâche");
  }

  return response.json();
}
