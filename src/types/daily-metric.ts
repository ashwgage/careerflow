export const metricTypes = [
  "weight",
  "calories",
  "wake_time",
  "study_hours",
  "distance",
] as const;

export type MetricType = (typeof metricTypes)[number];

export interface DailyMetric {
  id: string;
  metricType: MetricType;
  dateKey: string;
  numericValue: number | null;
  textValue: string | null;
  unit: string;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}