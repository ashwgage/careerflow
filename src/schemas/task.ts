import { z } from "zod";

import {
  taskPriorities,
  taskStatuses,
} from "@/types/task";

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required.")
    .max(120, "Title must be 120 characters or fewer."),
  description: z
    .string()
    .trim()
    .max(1000, "Description must be 1000 characters or fewer."),
  status: z.enum(taskStatuses),
  priority: z.enum(taskPriorities),
  dueDate: z.string(),
});

export type CreateTaskFormValues = z.infer<
  typeof createTaskSchema
>;