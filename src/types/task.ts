export const taskPriorities = [
  "low",
  "medium",
  "high",
  "urgent",
] as const;

export type TaskPriority = (typeof taskPriorities)[number];

export const taskStatuses = [
  "todo",
  "in_progress",
  "completed",
  "skipped",
] as const;

export type TaskStatus = (typeof taskStatuses)[number];

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
  completedAt: Date | null;
}