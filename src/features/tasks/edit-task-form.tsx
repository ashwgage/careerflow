"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { useAuth } from "@/providers/auth-provider";
import {
  createTaskSchema,
  type CreateTaskFormValues,
} from "@/schemas/task";
import { updateTask } from "@/services/tasks";
import type { Task } from "@/types/task";

const inputStyles =
  "mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-sans text-base text-slate-950 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

type EditTaskFormProps = {
  task: Task;
  onCancel: () => void;
  onSaved: () => void;
};

export function EditTaskForm({
  task,
  onCancel,
  onSaved,
}: EditTaskFormProps) {
  const { user } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(
    null,
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateTaskFormValues>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate
        ? format(task.dueDate, "yyyy-MM-dd")
        : "",
    },
  });

  async function onSubmit(values: CreateTaskFormValues) {
    setSubmitError(null);

    if (!user) {
      setSubmitError("You must be signed in to edit a task.");
      return;
    }

    try {
      await updateTask(user.uid, task.id, values);
      onSaved();
    } catch (error) {
      console.error("Unable to update task:", error);
      setSubmitError("Unable to save your changes.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5 rounded-xl border border-blue-200 bg-blue-50/40 p-5"
      noValidate
    >
      <div>
        <label
          htmlFor={`title-${task.id}`}
          className="block text-sm font-medium text-slate-700"
        >
          Title
        </label>

        <input
          id={`title-${task.id}`}
          type="text"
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
          htmlFor={`description-${task.id}`}
          className="block text-sm font-medium text-slate-700"
        >
          Description
        </label>

        <textarea
          id={`description-${task.id}`}
          rows={4}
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
            htmlFor={`status-${task.id}`}
            className="block text-sm font-medium text-slate-700"
          >
            Status
          </label>

          <select
            id={`status-${task.id}`}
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
            htmlFor={`priority-${task.id}`}
            className="block text-sm font-medium text-slate-700"
          >
            Priority
          </label>

          <select
            id={`priority-${task.id}`}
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
          htmlFor={`dueDate-${task.id}`}
          className="block text-sm font-medium text-slate-700"
        >
          Due date
        </label>

        <input
          id={`dueDate-${task.id}`}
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

      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}