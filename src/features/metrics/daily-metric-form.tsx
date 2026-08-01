"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { useAuth } from "@/providers/auth-provider";
import {
  dailyMetricSchema,
  type DailyMetricFormValues,
} from "@/schemas/daily-metric";
import { saveDailyMetric } from "@/services/daily-metrics";
import type {
  DailyMetric,
  MetricType,
} from "@/types/daily-metric";

const inputStyles =
  "mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-sans text-base text-slate-950 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const metricLabels: Record<MetricType, string> = {
  weight: "Weight",
  calories: "Calories",
  wake_time: "Wake-up time",
  study_hours: "Study hours",
  distance: "Distance walked",
};

const metricPlaceholders: Record<MetricType, string> = {
  weight: "80",
  calories: "1600",
  wake_time: "",
  study_hours: "5",
  distance: "2",
};

const metricUnits: Record<MetricType, string> = {
  weight: "kg",
  calories: "calories",
  wake_time: "",
  study_hours: "hours",
  distance: "miles",
};

type DailyMetricFormProps = {
  metricType: MetricType;
  dateKey: string;
  metric?: DailyMetric;
};

export function DailyMetricForm({
  metricType,
  dateKey,
  metric,
}: DailyMetricFormProps) {
  const { user } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(
    null,
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(
    null,
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DailyMetricFormValues>({
    resolver: zodResolver(dailyMetricSchema),
    defaultValues: {
      metricType,
      dateKey,
      numericValue:
        metric?.numericValue === null ||
        metric?.numericValue === undefined
          ? ""
          : String(metric.numericValue),
      textValue: metric?.textValue ?? "",
      notes: metric?.notes ?? "",
    },
  });

  useEffect(() => {
    reset({
      metricType,
      dateKey,
      numericValue:
        metric?.numericValue === null ||
        metric?.numericValue === undefined
          ? ""
          : String(metric.numericValue),
      textValue: metric?.textValue ?? "",
      notes: metric?.notes ?? "",
    });
  }, [dateKey, metric, metricType, reset]);

  async function onSubmit(values: DailyMetricFormValues) {
    setSubmitError(null);
    setSuccessMessage(null);

    if (!user) {
      setSubmitError("You must be signed in to save a metric.");
      return;
    }

    try {
      await saveDailyMetric(user.uid, values);
      setSuccessMessage("Metric saved.");
    } catch (error) {
      console.error("Unable to save daily metric:", error);
      setSubmitError("Unable to save this metric.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      noValidate
    >
      <input
        type="hidden"
        {...register("metricType")}
      />

      <input
        type="hidden"
        {...register("dateKey")}
      />

      <div>
        <h3 className="text-lg font-semibold text-slate-950">
          {metricLabels[metricType]}
        </h3>

        {metricType !== "wake_time" && (
          <p className="mt-1 text-sm text-slate-500">
            Unit: {metricUnits[metricType]}
          </p>
        )}
      </div>

      {metricType === "wake_time" ? (
        <div>
          <label
            htmlFor={`metric-${metricType}`}
            className="block text-sm font-medium text-slate-700"
          >
            Time
          </label>

          <input
            id={`metric-${metricType}`}
            type="time"
            {...register("textValue")}
            className={inputStyles}
          />

          {errors.textValue && (
            <p className="mt-1 text-sm text-red-600">
              {errors.textValue.message}
            </p>
          )}
        </div>
      ) : (
        <div>
          <label
            htmlFor={`metric-${metricType}`}
            className="block text-sm font-medium text-slate-700"
          >
            Value
          </label>

          <input
            id={`metric-${metricType}`}
            type="number"
            min="0"
            step="any"
            placeholder={metricPlaceholders[metricType]}
            {...register("numericValue")}
            className={inputStyles}
          />

          {errors.numericValue && (
            <p className="mt-1 text-sm text-red-600">
              {errors.numericValue.message}
            </p>
          )}
        </div>
      )}

      <div>
        <label
          htmlFor={`metric-notes-${metricType}`}
          className="block text-sm font-medium text-slate-700"
        >
          Notes
        </label>

        <textarea
          id={`metric-notes-${metricType}`}
          rows={2}
          placeholder="Optional notes"
          {...register("notes")}
          className={inputStyles}
        />

        {errors.notes && (
          <p className="mt-1 text-sm text-red-600">
            {errors.notes.message}
          </p>
        )}
      </div>

      {submitError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {submitError}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
        >
          {successMessage}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Saving..." : "Save metric"}
      </button>
    </form>
  );
}