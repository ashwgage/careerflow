"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { useAuth } from "@/providers/auth-provider";
import {
  createHabitSchema,
  type CreateHabitFormValues,
} from "@/schemas/habit";
import { createHabit } from "@/services/habits";
import { weekdays } from "@/types/habit";

const inputStyles =
  "mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-sans text-base text-slate-950 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const weekdayLabels = {
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
  saturday: "Sat",
  sunday: "Sun",
};

export function CreateHabitForm() {
  const { user } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(
    null,
  );

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CreateHabitFormValues>({
    resolver: zodResolver(createHabitSchema),
    defaultValues: {
      title: "",
      description: "",
      targetValue: "",
      unit: "",
      frequency: "daily",
      selectedDays: [],
      startDate: format(new Date(), "yyyy-MM-dd"),
    },
  });

  const frequency = watch("frequency");

  async function onSubmit(values: CreateHabitFormValues) {
    setSubmitError(null);
    setSuccessMessage(null);

    if (!user) {
      setSubmitError("You must be signed in to create a habit.");
      return;
    }

    try {
      await createHabit(user.uid, values);

      reset({
        title: "",
        description: "",
        targetValue: "",
        unit: "",
        frequency: "daily",
        selectedDays: [],
        startDate: format(new Date(), "yyyy-MM-dd"),
      });

      setSuccessMessage("Habit created successfully.");
    } catch (error) {
      console.error("Unable to create habit:", error);
      setSubmitError("Unable to create the habit. Please try again.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      noValidate
    >
      <div>
        <label
          htmlFor="habit-title"
          className="block text-sm font-medium text-slate-700"
        >
          Habit title
        </label>

        <input
          id="habit-title"
          type="text"
          placeholder="Study"
          {...register("title")}
          className={inputStyles}
        />

        {errors.title && (
          <p className="mt-1 text-sm text-red-600">
            {errors.title.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="habit-description"
          className="block text-sm font-medium text-slate-700"
        >
          Description
        </label>

        <textarea
          id="habit-description"
          rows={3}
          placeholder="Optional details"
          {...register("description")}
          className={inputStyles}
        />

        {errors.description && (
          <p className="mt-1 text-sm text-red-600">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="habit-target"
            className="block text-sm font-medium text-slate-700"
          >
            Target value
          </label>

          <input
            id="habit-target"
            type="number"
            min="0"
            step="any"
            placeholder="5"
            {...register("targetValue")}
            className={inputStyles}
          />

          {errors.targetValue && (
            <p className="mt-1 text-sm text-red-600">
              {errors.targetValue.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="habit-unit"
            className="block text-sm font-medium text-slate-700"
          >
            Unit
          </label>

          <input
            id="habit-unit"
            type="text"
            placeholder="hours"
            {...register("unit")}
            className={inputStyles}
          />

          {errors.unit && (
            <p className="mt-1 text-sm text-red-600">
              {errors.unit.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="habit-frequency"
          className="block text-sm font-medium text-slate-700"
        >
          Frequency
        </label>

        <select
          id="habit-frequency"
          {...register("frequency")}
          className={inputStyles}
        >
          <option value="daily">Every day</option>
          <option value="selected_days">Selected weekdays</option>
        </select>
      </div>

      {frequency === "selected_days" && (
        <div>
          <span className="block text-sm font-medium text-slate-700">
            Repeat on
          </span>

          <div className="mt-3 flex flex-wrap gap-2">
            {weekdays.map((day) => (
              <label
                key={day}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700"
              >
                <input
                  type="checkbox"
                  value={day}
                  {...register("selectedDays")}
                  className="h-4 w-4"
                />
                {weekdayLabels[day]}
              </label>
            ))}
          </div>

          {errors.selectedDays && (
            <p className="mt-2 text-sm text-red-600">
              {errors.selectedDays.message}
            </p>
          )}
        </div>
      )}

      <div>
        <label
          htmlFor="habit-start-date"
          className="block text-sm font-medium text-slate-700"
        >
          Start date
        </label>

        <input
          id="habit-start-date"
          type="date"
          {...register("startDate")}
          className={inputStyles}
        />

        {errors.startDate && (
          <p className="mt-1 text-sm text-red-600">
            {errors.startDate.message}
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
        className="w-full rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Creating habit..." : "Create habit"}
      </button>
    </form>
  );
}