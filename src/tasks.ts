export type Task = {
  id: string;
  title: string;
  completed: boolean;
};

export const storageKey = 'poriadok.tasks.v1';

function isTask(value: unknown): value is Task {
  if (!value || typeof value !== 'object') return false;

  const task = value as Partial<Task>;
  return typeof task.id === 'string'
    && typeof task.title === 'string'
    && typeof task.completed === 'boolean';
}

export function parseTasks(value: string | null): Task[] {
  if (!value) return [];

  try {
    const data: unknown = JSON.parse(value);
    return Array.isArray(data) ? data.filter(isTask) : [];
  } catch {
    return [];
  }
}

export function loadTasks() {
  try {
    return { tasks: parseTasks(localStorage.getItem(storageKey)), available: true };
  } catch {
    return { tasks: [], available: false };
  }
}
