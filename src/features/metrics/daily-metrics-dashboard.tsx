"use client";

import {
  addDays,
  format,
  isSameDay,
  startOfDay,
  subDays,
} from "date-fns";
import { useEffect, useMemo, useState } from "react";

import { DailyMetricForm } from "@/features/metrics/daily-metric-form";
import { useAuth } from "@/providers/auth-provider";
import { subscribeToDailyMetricsByDate } from "@/services/daily-metrics";
import type {
  DailyMetric,
  MetricType,
} from "@/types/daily-metric";
import { metricTypes } from "@/types/daily-metric";

function parseDateInput(value: string): Date {
  return new Date(`${value}T12:00:00`);
}

export function DailyMetricsDashboard() {
  const { user } = useAuth();

  const [selectedDate, setSelectedDate] = useState(
    startOfDay(new Date()),
  );
  const [metrics, setMetrics] = useState<DailyMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const dateKey = format(selectedDate, "yyyy-MM-dd");
  const today = startOfDay(new Date());
  const isViewingToday = isSameDay(selectedDate, today);

  useEffect(() => {
    if (!user) {
      setMetrics([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError(null);

    const unsubscribe = subscribeToDailyMetricsByDate(
      user.uid,
      dateKey,
      (nextMetrics) => {
        setMetrics(nextMetrics);
        setLoading(false);
      },
      (error) => {
        console.error("Unable to load daily metrics:", error);
        setLoadError("Unable to load your daily metrics.");
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [dateKey, user]);

  const metricsByType = useMemo(
    () =>
      new Map(
        metrics.map((metric) => [metric.metricType, metric]),
      ),
    [metrics],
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
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-600">
          Loading daily metrics...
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
          <div>
            <p className="text-sm font-medium text-slate-500">
              Daily metrics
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
              aria-label="Select metrics date"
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

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {metricTypes.map((metricType: MetricType) => (
          <DailyMetricForm
            key={`${metricType}-${dateKey}`}
            metricType={metricType}
            dateKey={dateKey}
            metric={metricsByType.get(metricType)}
          />
        ))}
      </div>
    </section>
  );
}