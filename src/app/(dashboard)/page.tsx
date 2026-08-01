import { DailyDashboard } from "@/features/dashboard/daily-dashboard";

export default function DashboardPage() {
  return (
    <section className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
          CareerFlow
        </p>

        <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">
          Dashboard
        </h1>

        <p className="mt-3 max-w-2xl text-slate-600">
          Review your tasks, habits, and daily metrics in one place.
        </p>
      </div>

      <DailyDashboard />
    </section>
  );
}