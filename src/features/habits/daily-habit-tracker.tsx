"use client";

import {
  addDays,
  format,
  getDay,
  isAfter,
  isSameDay,
  startOfDay,
  subDays,
} from "date-fns";
import { useEffect, useMemo, useState } from "react";

import { HabitProgressForm } from "@/features/habits/habit-progress-form";
import { useAuth } from "@/providers/auth-provider";
import { subscribeToHabitEntriesByDate } from "@/services/habit-entries";
import { subscribeToHabits } from "@/services/habits";
import type { Habit, Weekday } from "@/types/habit";
import type { HabitEntry } from "@/types/habit-entry";

const weekdayByIndex: Record<number, Weekday> = {
  0: "sunday",
  1: "monday",
  2: "tuesday",
  3: "wednesday",
  4: "thursday",
  5: "friday",
  6: "saturday",
};

function parseDateInput(value: string): Date {
  return new Date(`${value}T12:00:00`);
}

function isHabitScheduledForDate(
  habit: Habit,
  selectedDate: Date,
): boolean {
  const selectedDay = startOfDay(selectedDate);
  const habitStartDay = startOfDay(habit.startDate);

  if (!habit.active || isAfter(habitStartDay, selectedDay)) {
    return false;
  }

  if (habit.frequency === "daily") {
    return true;
  }

  const weekday = weekdayByIndex[getDay(selectedDay)];

  return habit.selectedDays.includes(weekday);
}

export function DailyHabitTracker() {
  const { user } = useAuth();

  const [habits, setHabits] = useState<Habit[]>([]);
  const [entries, setEntries] = useState<HabitEntry[]>([]);
  const [selectedDate, setSelectedDate] = useState(
    startOfDay(new Date()),
  );
  const [habitsLoading, setHabitsLoading] = useState(true);
  const [entriesLoading, setEntriesLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const dateKey = format(selectedDate, "yyyy-MM-dd");
  const today = startOfDay(new Date());
  const isViewingToday = isSameDay(selectedDate, today);

  useEffect(() => {
    if (!user) {
      setHabits([]);
      setHabitsLoading(false);
      return;
    }

    setHabitsLoading(true);
    setLoadError(null);

    const unsubscribe = subscribeToHabits(
      user.uid,
      (nextHabits) => {
        setHabits(nextHabits);
        setHabitsLoading(false);
      },
      (error) => {
        console.error("Unable to load habits:", error);
        setLoadError("Unable to load your habits.");
        setHabitsLoading(false);
      },
    );

    return unsubscribe;
  }, [user]);

  useEffect(() => {
    if (!user) {
      setEntries([]);
      setEntriesLoading(false);
      return;
    }

    setEntriesLoading(true);
    setLoadError(null);

    const unsubscribe = subscribeToHabitEntriesByDate(
      user.uid,
      dateKey,
      (nextEntries) => {
        setEntries(nextEntries);
        setEntriesLoading(false);
      },
      (error) => {
        console.error("Unable to load habit progress:", error);
        setLoadError("Unable to load your habit progress.");
        setEntriesLoading(false);
      },
    );

    return unsubscribe;
  }, [dateKey, user]);

  const scheduledHabits = useMemo(
    () =>
      habits.filter((habit) =>
        isHabitScheduledForDate(habit, selectedDate),
      ),
    [habits, selectedDate],
  );

  const entriesByHabitId = useMemo(
    () =>
      new Map(
        entries.map((entry) => [entry.habitId, entry]),
      ),
    [entries],
  );

  const completedCount = useMemo(
    () =>
      scheduledHabits.filter((habit) => {
        const entry = entriesByHabitId.get(habit.id);

        if (!entry) {
          return false;
        }

        if (habit.targetValue !== null) {
          return (
            entry.value !== null &&
            entry.value >= habit.targetValue
          );
        }

        return entry.completed;
      }).length,
    [entriesByHabitId, scheduledHabits],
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

  if (habitsLoading || entriesLoading) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-600">
          Loading daily habits...
        </p>
      </section>
    );
  }

  if (loadError) {
    return (
      <section
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700"
      >
        {loadError}
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Daily habit progress
              </p>

              <h2 className="mt-1 text-2xl font-semibold text-slate-950">
                {isViewingToday
                  ? "Today"
                  : format(
                      selectedDate,
                      "EEEE, MMMM d, yyyy",
                    )}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-50 px-4 py-3 text-sm">
              <span className="font-semibold text-blue-700">
                {completedCount}
              </span>
              <span className="text-blue-600">
                {" "}
                of {scheduledHabits.length} completed
              </span>
            </div>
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
              aria-label="Select habit date"
              value={dateKey}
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
      </div>

      {scheduledHabits.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <h3 className="text-lg font-semibold text-slate-900">
            No habits scheduled
          </h3>

          <p className="mt-2 text-sm text-slate-600">
            No active habits are scheduled for this date.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {scheduledHabits.map((habit) => (
            <HabitProgressForm
              key={`${habit.id}-${dateKey}`}
              habit={habit}
              dateKey={dateKey}
              entry={entriesByHabitId.get(habit.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}