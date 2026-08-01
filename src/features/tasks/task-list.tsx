"use client";

import {
  addDays,
  format,
  isAfter,
  isBefore,
  isSameDay,
  startOfDay,
  subDays,
} from "date-fns";
import { useEffect, useMemo, useState } from "react";

import { EditTaskForm } from "@/features/tasks/edit-task-form";
import { useAuth } from "@/providers/auth-provider";
import {
  completeTask,
  deleteTask,
  reopenTask,
  subscribeToTasks,
} from "@/services/tasks";
import type { Task } from "@/types/task";

const priorityStyles = {
  low: "bg-slate-100 text-slate-700",
  medium: "bg-blue-100 text-blue-700",
  high: "bg-amber-100 text-amber-700",
  urgent: "bg-red-100 text-red-700",
};

const statusLabels = {
  todo: "To Do",
  in_progress: "In Progress",
  completed: "Completed",
  skipped: "Skipped",
};

function parseDateInput(value: string): Date {
  return new Date(`${value}T12:00:00`);
}

function TaskCard({ task }: { task: Task }) {
  const { user } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] =
    useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const isCompleted = task.status === "completed";

  async function handleStatusChange() {
    if (!user) {
      setActionError("You must be signed in to update a task.");
      return;
    }

    setIsUpdatingStatus(true);
    setActionError(null);

    try {
      if (isCompleted) {
        await reopenTask(user.uid, task.id);
      } else {
        await completeTask(user.uid, task.id);
      }
    } catch (error) {
      console.error("Unable to update task status:", error);
      setActionError("Unable to update this task.");
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  async function handleDelete() {
    if (!user) {
      setActionError("You must be signed in to delete a task.");
      return;
    }

    setIsDeleting(true);
    setActionError(null);

    try {
      await deleteTask(user.uid, task.id);
    } catch (error) {
      console.error("Unable to delete task:", error);
      setActionError("Unable to delete this task.");
      setIsDeleting(false);
    }
  }

  if (isEditing) {
    return (
      <li>
        <EditTaskForm
          task={task}
          onCancel={() => setIsEditing(false)}
          onSaved={() => setIsEditing(false)}
        />
      </li>
    );
  }

  return (
    <li
      className={`rounded-2xl border p-5 shadow-sm transition ${
        isCompleted
          ? "border-green-200 bg-green-50/40"
          : "border-slate-200 bg-white"
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <h3
            className={`text-lg font-semibold ${
              isCompleted
                ? "text-slate-500 line-through"
                : "text-slate-950"
            }`}
          >
            {task.title}
          </h3>

          {task.description && (
            <p
              className={`mt-2 whitespace-pre-wrap text-sm ${
                isCompleted
                  ? "text-slate-400 line-through"
                  : "text-slate-600"
              }`}
            >
              {task.description}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`rounded-full px-2.5 py-1 font-medium ${
                isCompleted
                  ? "bg-green-100 text-green-700"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              {statusLabels[task.status]}
            </span>

            <span
              className={`rounded-full px-2.5 py-1 font-medium ${
                priorityStyles[task.priority]
              }`}
            >
              {task.priority.charAt(0).toUpperCase() +
                task.priority.slice(1)}
            </span>

            {task.dueDate && (
              <span className="rounded-full bg-violet-100 px-2.5 py-1 font-medium text-violet-700">
                Due {format(task.dueDate, "MMM d, yyyy")}
              </span>
            )}

            {task.completedAt && (
              <span className="rounded-full bg-green-100 px-2.5 py-1 font-medium text-green-700">
                Completed{" "}
                {format(task.completedAt, "MMM d, yyyy h:mm a")}
              </span>
            )}
          </div>

          {actionError && (
            <p
              role="alert"
              className="mt-3 text-sm text-red-600"
            >
              {actionError}
            </p>
          )}

          {showDeleteConfirmation && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
              <p className="text-sm font-medium text-red-800">
                Delete this task permanently?
              </p>

              <p className="mt-1 text-sm text-red-700">
                This action cannot be undone.
              </p>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirmation(false)}
                  disabled={isDeleting}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isDeleting ? "Deleting..." : "Delete permanently"}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
          <p className="text-xs text-slate-400">
            Created {format(task.createdAt, "MMM d, yyyy")}
          </p>

          <div className="flex flex-wrap gap-2 sm:justify-end">
            <button
              type="button"
              onClick={handleStatusChange}
              disabled={isUpdatingStatus || isDeleting}
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                isCompleted
                  ? "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                  : "bg-green-600 text-white hover:bg-green-700"
              }`}
            >
              {isUpdatingStatus
                ? "Updating..."
                : isCompleted
                  ? "Reopen"
                  : "Complete"}
            </button>

            <button
              type="button"
              onClick={() => {
                setActionError(null);
                setIsEditing(true);
              }}
              disabled={isDeleting}
              className="rounded-lg border border-blue-300 bg-white px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:opacity-60"
            >
              Edit
            </button>

            <button
              type="button"
              onClick={() => {
                setActionError(null);
                setShowDeleteConfirmation(true);
              }}
              disabled={isDeleting}
              className="rounded-lg border border-red-300 bg-white px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-60"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}

function TaskSection({
  title,
  description,
  tasks,
  emptyMessage,
}: {
  title: string;
  description?: string;
  tasks: Task[];
  emptyMessage: string;
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-slate-950">
          {title}
        </h2>

        {description && (
          <p className="mt-1 text-sm text-slate-600">
            {description}
          </p>
        )}
      </div>

      {tasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
          <p className="text-sm text-slate-600">
            {emptyMessage}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </ul>
      )}
    </section>
  );
}

export function TaskList() {
  const { user } = useAuth();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(
    startOfDay(new Date()),
  );

  useEffect(() => {
    if (!user) {
      setTasks([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError(null);

    const unsubscribe = subscribeToTasks(
      user.uid,
      (nextTasks) => {
        setTasks(nextTasks);
        setLoading(false);
      },
      (error) => {
        console.error("Unable to load tasks:", error);
        setLoadError("Unable to load your tasks.");
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [user]);

  const today = startOfDay(new Date());
  const selectedDay = startOfDay(selectedDate);
  const isViewingToday = isSameDay(selectedDay, today);

  const selectedDateTasks = useMemo(
    () =>
      tasks.filter(
        (task) =>
          task.dueDate &&
          isSameDay(startOfDay(task.dueDate), selectedDay),
      ),
    [selectedDay, tasks],
  );

  const futureTasks = useMemo(
    () =>
      tasks
        .filter(
          (task) =>
            task.dueDate &&
            isAfter(startOfDay(task.dueDate), today),
        )
        .sort((firstTask, secondTask) => {
          if (!firstTask.dueDate || !secondTask.dueDate) {
            return 0;
          }

          return (
            firstTask.dueDate.getTime() -
            secondTask.dueDate.getTime()
          );
        }),
    [tasks, today],
  );

  const pastTasks = useMemo(
    () =>
      tasks.filter(
        (task) =>
          task.dueDate &&
          isBefore(startOfDay(task.dueDate), today),
      ),
    [tasks, today],
  );

  const unscheduledTasks = useMemo(
    () => tasks.filter((task) => !task.dueDate),
    [tasks],
  );

  function goToPreviousDay() {
    setSelectedDate((currentDate) =>
      subDays(currentDate, 1),
    );
  }

  function goToNextDay() {
    setSelectedDate((currentDate) =>
      addDays(currentDate, 1),
    );
  }

  function goToToday() {
    setSelectedDate(startOfDay(new Date()));
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-600">
          Loading tasks...
        </p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700"
      >
        {loadError}
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Browse your task history
            </p>

            <h2 className="mt-1 text-xl font-semibold text-slate-950">
              {isViewingToday
                ? "Today"
                : format(selectedDate, "EEEE, MMMM d, yyyy")}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={goToPreviousDay}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              ← Previous
            </button>

            <input
              type="date"
              aria-label="Select task date"
              value={format(selectedDate, "yyyy-MM-dd")}
              onChange={(event) => {
                if (event.target.value) {
                  setSelectedDate(
                    parseDateInput(event.target.value),
                  );
                }
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-sans text-sm text-slate-950 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <button
              type="button"
              onClick={goToNextDay}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Next →
            </button>

            {!isViewingToday && (
              <button
                type="button"
                onClick={goToToday}
                className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Return to today
              </button>
            )}
          </div>
        </div>
      </section>

      <TaskSection
        title={
          isViewingToday
            ? "Your tasks for today"
            : `Your tasks for ${format(
                selectedDate,
                "MMMM d, yyyy",
              )}`
        }
        description={
          isViewingToday
            ? "Tasks with a due date of today."
            : "Tasks scheduled for the selected date."
        }
        tasks={selectedDateTasks}
        emptyMessage={
          isViewingToday
            ? "You have no tasks due today."
            : "No tasks were scheduled for this date."
        }
      />

      {isViewingToday && (
        <TaskSection
          title="Your tasks for the future"
          description="Upcoming tasks ordered by due date."
          tasks={futureTasks}
          emptyMessage="You have no future tasks scheduled."
        />
      )}

      {isViewingToday && pastTasks.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <p className="text-sm text-slate-600">
            You have{" "}
            <span className="font-semibold text-slate-900">
              {pastTasks.length}
            </span>{" "}
            past-due or historical{" "}
            {pastTasks.length === 1 ? "task" : "tasks"}. Use the
            calendar above to view previous dates.
          </p>
        </section>
      )}

      {isViewingToday && (
        <TaskSection
          title="Tasks without a due date"
          description="Tasks that have not been scheduled yet."
          tasks={unscheduledTasks}
          emptyMessage="You have no unscheduled tasks."
        />
      )}
    </div>
  );
}