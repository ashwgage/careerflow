import { CreateTaskForm } from "@/features/tasks/create-task-form";
import { TaskList } from "@/features/tasks/task-list";

export default function TasksPage() {
  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Tasks</h1>

        <p className="mt-2 text-slate-600">
          Create one-time tasks for homework, applications,
          workouts, errands, and follow-up actions.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        <div className="order-2 lg:order-1">
          <TaskList />
        </div>

        <div className="order-1 lg:order-2">
          <CreateTaskForm />
        </div>
      </div>
    </section>
  );
}