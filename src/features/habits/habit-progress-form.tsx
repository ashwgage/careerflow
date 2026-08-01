"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { useAuth } from "@/providers/auth-provider";
import {
  habitEntrySchema,
  type HabitEntryFormValues,
} from "@/schemas/habit-entry";
import { saveHabitEntry } from "@/services/habit-entries";
import type { Habit } from "@/types/habit";
import type { HabitEntry } from "@/types/habit-entry";

const inputStyles =
  "mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-sans text-base text-slate-950 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

type HabitProgressFormProps = {
  habit: Habit;
  dateKey: string;
  entry?: HabitEntry;
};

export function HabitProgressForm({
  habit,
  dateKey,
  entry,
}: HabitProgressFormProps) {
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
  } = useForm<HabitEntryFormValues>({
    resolver: zodResolver(habitEntrySchema),
    defaultValues: {
      value:
        entry?.value === null || entry?.value === undefined
          ? ""
          : String(entry.value),
      completed: entry?.completed ?? false,
      notes: entry?.notes ?? "",
    },
  });

  useEffect(() => {
    reset({
      value:
        entry?.value === null || entry?.value === undefined
          ? ""
          : String(entry.value),
      completed: entry?.completed ?? false,
      notes: entry?.notes ?? "",
    });
  }, [entry, reset]);

  async function onSubmit(values: HabitEntryFormValues) {
    setSubmitError(null);
    setSuccessMessage(null);

    if (!user) {
      setSubmitError("You must be signed in to save progress.");
      return;
    }

    if (!habit.active) {
      setSubmitError("Archived habits cannot receive new progress.");
      return;
    }

    try {
      await saveHabitEntry(
        user.uid,
        habit.id,
        dateKey,
        values,
      );

      setSuccessMessage("Progress saved.");
    } catch (error) {
      console.error("Unable to save habit progress:", error);
      setSubmitError("Unable to save progress. Please try again.");
    }
  }

  const hasNumericTarget = habit.targetValue !== null;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      noValidate
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-950">
              {habit.title}
            </h3>

            {habit.description && (
              <p className="mt-1 text-sm text-slate-600">
                {habit.description}
              </p>
            )}
          </div>

          {habit.targetValue !== null && (
            <span className="rounded-full bg-violet-100 px-2.5 py-1 text-xs font-medium text-violet-700">
              Target: {habit.targetValue}
              {habit.unit ? ` ${habit.unit}` : ""}
            </span>
          )}
        </div>
      </div>

      {hasNumericTarget ? (
        <div>
          <label
            htmlFor={`habit-value-${habit.id}`}
            className="block text-sm font-medium text-slate-700"
          >
            Progress
          </label>

          <input
            id={`habit-value-${habit.id}`}
            type="number"
            min="0"
            step="any"
            placeholder={`Enter ${habit.unit || "progress"}`}
            {...register("value")}
            className={inputStyles}
          />

          {errors.value && (
            <p className="mt-1 text-sm text-red-600">
              {errors.value.message}
            </p>
          )}
        </div>
      ) : (
        <label className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <input
            type="checkbox"
            {...register("completed")}
            className="h-4 w-4"
          />

          <span className="text-sm font-medium text-slate-700">
            Mark complete
          </span>
        </label>
      )}

      <div>
        <label
          htmlFor={`habit-notes-${habit.id}`}
          className="block text-sm font-medium text-slate-700"
        >
          Notes
        </label>

        <textarea
          id={`habit-notes-${habit.id}`}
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
        disabled={isSubmitting || !habit.active}
        className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Saving..." : "Save progress"}
      </button>
    </form>
  );
}