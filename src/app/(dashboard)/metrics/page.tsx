import { DailyMetricsDashboard } from "@/features/metrics/daily-metrics-dashboard";

export default function MetricsPage() {
  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-950">
          Daily metrics
        </h1>

        <p className="mt-2 text-slate-600">
          Record weight, calories, wake-up time, study hours,
          and walking distance for each day.
        </p>
      </div>

      <DailyMetricsDashboard />
    </section>
  );
}