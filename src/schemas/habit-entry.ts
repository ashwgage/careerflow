import { z } from "zod";

export const habitEntrySchema = z.object({
  value: z
    .string()
    .refine(
      (value) =>
        value === "" ||
        (!Number.isNaN(Number(value)) && Number(value) >= 0),
      "Progress must be zero or greater.",
    ),
  completed: z.boolean(),
  notes: z
    .string()
    .trim()
    .max(500, "Notes must be 500 characters or fewer."),
});

export type HabitEntryFormValues = z.infer<
  typeof habitEntrySchema
>;