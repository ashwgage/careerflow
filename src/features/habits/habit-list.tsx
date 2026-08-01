"use client";

import { format } from "date-fns";
import { useEffect, useMemo, useState } from "react";

import { useAuth } from "@/providers/auth-provider";
import {
  archiveHabit,
  reactivateHabit,
  subscribeToHabits,
} from "@/services/habits";
import type { Habit } from "@/types/habit";

const weekdayLabels = {
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
  saturday: "Sat",
  sunday: "Sun",
};

function HabitCard({ habit }: { habit: Habit }) {
  const { user } = useAuth();
  const [isUpdating, setIsUpdating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(
    null,
  );

  const schedule =
    habit.frequency === "daily"
      ? "Every day"
      : habit.selectedDays
          .map((day) => weekdayLabels[day])
          .join(", ");

  async function handleStatusChange() {
    if (!user) {
      setActionError("You must be signed in to update a habit.");
      return;
    }

    setIsUpdating(true);
    setActionError(null);

    try {
      if (habit.active) {
        await archiveHabit(user.uid, habit.id);
      } else {
        await reactivateHabit(user.uid, habit.id);
      }
    } catch (error) {
      console.error("Unable to update habit:", error);
      setActionError("Unable to update this habit.");
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <li
      className={`rounded-2xl border p-5 shadow-sm ${
        habit.active
          ? "border-slate-200 bg-white"
          : "border-slate-200 bg-slate-50"
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3
              className={`text-lg font-semibold ${
                habit.active
                  ? "text-slate-950"
                  : "text-slate-500"
              }`}
            >
              {habit.title}
            </h3>

            <span
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                habit.active
                  ? "bg-green-100 text-green-700"
                  : "bg-slate-200 text-slate-600"
              }`}
            >
              {habit.active ? "Active" : "Archived"}
            </span>
          </div>

          {habit.description && (
            <p
              className={`mt-2 whitespace-pre-wrap text-sm ${
                habit.active
                  ? "text-slate-600"
                  : "text-slate-400"
              }`}
            >
              {habit.description}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-blue-100 px-2.5 py-1 font-medium text-blue-700">
              {schedule}
            </span>

            {habit.targetValue !== null && (
              <span className="rounded-full bg-violet-100 px-2.5 py-1 font-medium text-violet-700">
                Target: {habit.targetValue}
                {habit.unit ? ` ${habit.unit}` : ""}
              </span>
            )}

            <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
              Started {format(habit.startDate, "MMM d, yyyy")}
            </span>
          </div>

          {actionError && (
            <p
              role="alert"
              className="mt-3 text-sm text-red-600"
            >
              {actionError}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
          <p className="text-xs text-slate-400">
            Created {format(habit.createdAt, "MMM d, yyyy")}
          </p>

          <button
            type="button"
            onClick={handleStatusChange}
            disabled={isUpdating}
            className={`rounded-lg px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
              habit.active
                ? "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            {isUpdating
              ? "Updating..."
              : habit.active
                ? "Archive"
                : "Reactivate"}
          </button>
        </div>
      </div>
    </li>
  );
}

function HabitSection({
  title,
  description,
  habits,
  emptyMessage,
}: {
  title: string;
  description: string;
  habits: Habit[];
  emptyMessage: string;
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-slate-950">
          {title}
        </h2>

        <p className="mt-1 text-sm text-slate-600">
          {description}
        </p>
      </div>

      {habits.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
          <p className="text-sm text-slate-600">
            {emptyMessage}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {habits.map((habit) => (
            <HabitCard key={habit.id} habit={habit} />
          ))}
        </ul>
      )}
    </section>
  );
}

export function HabitList() {
  const { user } = useAuth();

  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setHabits([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError(null);

    const unsubscribe = subscribeToHabits(
      user.uid,
      (nextHabits) => {
        setHabits(nextHabits);
        setLoading(false);
      },
      (error) => {
        console.error("Unable to load habits:", error);
        setLoadError("Unable to load your habits.");
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [user]);

  const activeHabits = useMemo(
    () => habits.filter((habit) => habit.active),
    [habits],
  );

  const archivedHabits = useMemo(
    () => habits.filter((habit) => !habit.active),
    [habits],
  );

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-600">
          Loading habits...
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
      <HabitSection
        title="Active habits"
        description="Habits currently included in your routine."
        habits={activeHabits}
        emptyMessage="You have no active habits."
      />

      <HabitSection
        title="Archived habits"
        description="Paused habits remain available for your history."
        habits={archivedHabits}
        emptyMessage="You have no archived habits."
      />
    </div>
  );
}