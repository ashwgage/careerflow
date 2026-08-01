import { z } from "zod";

import { metricTypes } from "@/types/daily-metric";

export const dailyMetricSchema = z
  .object({
    metricType: z.enum(metricTypes),
    dateKey: z
      .string()
      .min(1, "Date is required."),
    numericValue: z.string(),
    textValue: z.string(),
    notes: z
      .string()
      .trim()
      .max(500, "Notes must be 500 characters or fewer."),
  })
  .superRefine((values, context) => {
    if (values.metricType === "wake_time") {
      if (!values.textValue) {
        context.addIssue({
          code: "custom",
          path: ["textValue"],
          message: "Wake-up time is required.",
        });
      }

      return;
    }

    if (
      values.numericValue === "" ||
      Number.isNaN(Number(values.numericValue)) ||
      Number(values.numericValue) < 0
    ) {
      context.addIssue({
        code: "custom",
        path: ["numericValue"],
        message: "Enter a value of zero or greater.",
      });
    }
  });

export type DailyMetricFormValues = z.infer<
  typeof dailyMetricSchema
>;