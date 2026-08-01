"use client";

import {
  addDays,
  format,
  isSameDay,
  startOfDay,
  subDays,
} from "date-fns";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { useAuth } from "@/providers/auth-provider";
import { subscribeToDailyMetricsByDate } from "@/services/daily-metrics";
import { subscribeToHabitEntriesByDate } from "@/services/habit-entries";
import { subscribeToHabits } from "@/services/habits";
import { subscribeToTasks } from "@/services/tasks";
import type { DailyMetric } from "@/types/daily-metric";
import type { Habit } from "@/types/habit";
import type { HabitEntry } from "@/types/habit-entry";
import type { Task } from "@/types/task";

function parseDateInput(value: string): Date {
  return new Date(`${value}T12:00:00`);
}

export function DailyDashboard() {
  const { user } = useAuth();

  const [selectedDate, setSelectedDate] = useState(
    startOfDay(new Date()),
  );
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [entries, setEntries] = useState<HabitEntry[]>([]);
  const [metrics, setMetrics] = useState<DailyMetric[]>([]);
  const [loading, setLoading] = useState(true);

  const dateKey = format(selectedDate, "yyyy-MM-dd");
  const isViewingToday = isSameDay(
    selectedDate,
    startOfDay(new Date()),
  );

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const unsubscribeTasks = subscribeToTasks(
      user.uid,
      setTasks,
      console.error,
    );

    const unsubscribeHabits = subscribeToHabits(
      user.uid,
      setHabits,
      console.error,
    );

    const unsubscribeEntries = subscribeToHabitEntriesByDate(
      user.uid,
      dateKey,
      setEntries,
      console.error,
    );

    const unsubscribeMetrics = subscribeToDailyMetricsByDate(
      user.uid,
      dateKey,
      (nextMetrics) => {
        setMetrics(nextMetrics);
        setLoading(false);
      },
      (error) => {
        console.error(error);
        setLoading(false);
      },
    );

    return () => {
      unsubscribeTasks();
      unsubscribeHabits();
      unsubscribeEntries();
      unsubscribeMetrics();
    };
  }, [dateKey, user]);

  const selectedTasks = useMemo(
    () =>
      tasks.filter(
        (task) =>
          task.dueDate &&
          format(task.dueDate, "yyyy-MM-dd") === dateKey,
      ),
    [dateKey, tasks],
  );

  const activeHabits = useMemo(
    () => habits.filter((habit) => habit.active),
    [habits],
  );

  const completedHabitCount = useMemo(
    () =>
      activeHabits.filter((habit) => {
        const entry = entries.find(
          (currentEntry) => currentEntry.habitId === habit.id,
        );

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
    [activeHabits, entries],
  );

  if (loading) {
    return (
      <p className="text-sm text-slate-600">
        Loading dashboard...
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Daily overview
            </p>

            <h2 className="mt-1 text-2xl font-semibold text-slate-950">
              {isViewingToday
                ? "Today"
                : format(selectedDate, "EEEE, MMMM d, yyyy")}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                setSelectedDate((date) => subDays(date, 1))
              }
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold"
            >
              ← Previous
            </button>

            <input
              type="date"
              value={dateKey}
              onChange={(event) => {
                if (event.target.value) {
                  setSelectedDate(
                    parseDateInput(event.target.value),
                  );
                }
              }}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />

            <button
              type="button"
              onClick={() =>
                setSelectedDate((date) => addDays(date, 1))
              }
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold"
            >
              Next →
            </button>

            {!isViewingToday && (
              <button
                type="button"
                onClick={() =>
                  setSelectedDate(startOfDay(new Date()))
                }
                className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white"
              >
                Today
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-3">
        <SummaryCard
          title="Tasks"
          value={String(selectedTasks.length)}
          description={
            selectedTasks.length === 1
              ? "task due"
              : "tasks due"
          }
          href="/tasks"
          linkLabel="View tasks"
        />

        <SummaryCard
          title="Habits"
          value={`${completedHabitCount}/${activeHabits.length}`}
          description="completed"
          href="/habits"
          linkLabel="View habits"
        />

        <SummaryCard
          title="Metrics"
          value={String(metrics.length)}
          description={
            metrics.length === 1
              ? "metric recorded"
              : "metrics recorded"
          }
          href="/metrics"
          linkLabel="View metrics"
        />
      </div>
    </div>
  );
}

function SummaryCard({
  title,
  value,
  description,
  href,
  linkLabel,
}: {
  title: string;
  value: string;
  description: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">
        {title}
      </p>

      <p className="mt-3 text-3xl font-bold text-slate-950">
        {value}
      </p>

      <p className="mt-1 text-sm text-slate-600">
        {description}
      </p>

      <Link
        href={href}
        className="mt-5 inline-block text-sm font-semibold text-blue-600 hover:text-blue-700"
      >
        {linkLabel} →
      </Link>
    </section>
  );
}