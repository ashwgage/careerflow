import { z } from "zod";

import {
  habitFrequencies,
  weekdays,
} from "@/types/habit";

export const createHabitSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required.")
      .max(120, "Title must be 120 characters or fewer."),
    description: z
      .string()
      .trim()
      .max(
        1000,
        "Description must be 1000 characters or fewer.",
      ),
    targetValue: z
      .string()
      .refine(
        (value) =>
          value === "" ||
          (!Number.isNaN(Number(value)) &&
            Number(value) > 0),
        "Target value must be greater than zero.",
      ),
    unit: z
      .string()
      .trim()
      .max(40, "Unit must be 40 characters or fewer."),
    frequency: z.enum(habitFrequencies),
    selectedDays: z.array(z.enum(weekdays)),
    startDate: z
      .string()
      .min(1, "Start date is required."),
  })
  .superRefine((values, context) => {
    if (
      values.frequency === "selected_days" &&
      values.selectedDays.length === 0
    ) {
      context.addIssue({
        code: "custom",
        path: ["selectedDays"],
        message: "Select at least one weekday.",
      });
    }
  });

export type CreateHabitFormValues = z.infer<
  typeof createHabitSchema
>;