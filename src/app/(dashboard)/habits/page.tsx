import { CreateHabitForm } from "@/features/habits/create-habit-form";
import { DailyHabitTracker } from "@/features/habits/daily-habit-tracker";
import { HabitList } from "@/features/habits/habit-list";

export default function HabitsPage() {
  return (
    <section className="space-y-12">
      <div>
        <h1 className="text-3xl font-bold text-slate-950">
          Habits
        </h1>

        <p className="mt-2 text-slate-600">
          Create recurring goals and record your progress for
          each day.
        </p>
      </div>

      <DailyHabitTracker />

      <div className="border-t border-slate-200 pt-10">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
          <div className="order-2 lg:order-1">
            <HabitList />
          </div>

          <div className="order-1 lg:order-2">
            <CreateHabitForm />
          </div>
        </div>
      </div>
    </section>
  );
}