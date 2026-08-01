export interface HabitEntry {
  id: string;
  habitId: string;
  dateKey: string;
  value: number | null;
  completed: boolean;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}