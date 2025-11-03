export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskIdType = string;
export type DateInString = string;

export interface Task {
  id?: TaskIdType;
  title: string;
  description?: string;
  createdAt?: DateInString
  status?: TaskStatus;
  priority?: TaskPriority;
  deadline?: DateInString;
  dueDate?: DateInString;
}

const BASE_URL = (import.meta && typeof import.meta.env !== 'undefined' && (import.meta.env as any).VITE_API_URL) || 'http://localhost:3000';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const t = await res.text();
    throw new Error(t || res.statusText);
  }
  return res.json() as Promise<T>;
}

export async function createTask(payload: Omit<Task, 'id' | 'createdAt'>): Promise<Task> {
  const task: Task = { ...payload, createdAt: new Date().toISOString() };
  const res = await fetch(`${BASE_URL}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task),
  });
  return handleResponse<Task>(res);
}

export async function updateTask(id: TaskIdType, updates: Partial<Task>, usePatch = true): Promise<Task> {
  const method = usePatch ? 'PATCH' : 'PUT';
  const res = await fetch(`${BASE_URL}/tasks/${id}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  return handleResponse<Task>(res);
}

export async function getTask(id: TaskIdType): Promise<Task> {
  const res = await fetch(`${BASE_URL}/tasks/${id}`);
  return handleResponse<Task>(res);
}

export async function deleteTask(id: TaskIdType): Promise<void> {
  const res = await fetch(`${BASE_URL}/tasks/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error(`Failed to delete task ${id}: ${res.status} ${res.statusText}`);
}

export async function listTasks(): Promise<Task[]> {
  const res = await fetch(`${BASE_URL}/tasks`);
  return handleResponse<Task[]>(res);
}
