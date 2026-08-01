export const habitFrequencies = [
  "daily",
  "selected_days",
] as const;

export type HabitFrequency =
  (typeof habitFrequencies)[number];

export const weekdays = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

export type Weekday = (typeof weekdays)[number];

export interface Habit {
  id: string;
  title: string;
  description: string;
  targetValue: number | null;
  unit: string;
  frequency: HabitFrequency;
  selectedDays: Weekday[];
  startDate: Date;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}