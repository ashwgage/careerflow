"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import {
  createTaskSchema,
  type CreateTaskFormValues,
} from "@/schemas/task";
import { createTask } from "@/services/tasks";
import { useAuth } from "@/providers/auth-provider";

const inputStyles =
  "mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-sans text-base text-slate-950 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export function CreateTaskForm() {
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
  } = useForm<CreateTaskFormValues>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      status: "todo",
      priority: "medium",
      dueDate: "",
    },
  });

  async function onSubmit(values: CreateTaskFormValues) {
    setSubmitError(null);
    setSuccessMessage(null);

    if (!user) {
      setSubmitError("You must be signed in to create a task.");
      return;
    }

    try {
      await createTask(user.uid, values);

      reset();
      setSuccessMessage("Task created successfully.");
    } catch (error) {
      console.error("Unable to create task:", error);
      setSubmitError("Unable to create the task. Please try again.");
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
          htmlFor="title"
          className="block text-sm font-medium text-slate-700"
        >
          Title
        </label>

        <input
          id="title"
          type="text"
          placeholder="Complete XYZ homework assignment"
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
          htmlFor="description"
          className="block text-sm font-medium text-slate-700"
        >
          Description
        </label>

        <textarea
          id="description"
          rows={4}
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
            htmlFor="status"
            className="block text-sm font-medium text-slate-700"
          >
            Status
          </label>

          <select
            id="status"
            {...register("status")}
            className={inputStyles}
          >
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="skipped">Skipped</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="priority"
            className="block text-sm font-medium text-slate-700"
          >
            Priority
          </label>

          <select
            id="priority"
            {...register("priority")}
            className={inputStyles}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="dueDate"
          className="block text-sm font-medium text-slate-700"
        >
          Due date
        </label>

        <input
          id="dueDate"
          type="date"
          {...register("dueDate")}
          className={inputStyles}
        />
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
        {isSubmitting ? "Creating task..." : "Create task"}
      </button>
    </form>
  );
}