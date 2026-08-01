import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  Timestamp,
  type Unsubscribe,
} from "firebase/firestore";

import { db } from "@/lib/firebase/client";
import type { DailyMetricFormValues } from "@/schemas/daily-metric";
import type {
  DailyMetric,
  MetricType,
} from "@/types/daily-metric";

const metricUnits: Record<MetricType, string> = {
  weight: "kg",
  calories: "calories",
  wake_time: "",
  study_hours: "hours",
  distance: "miles",
};

export async function saveDailyMetric(
  userId: string,
  values: DailyMetricFormValues,
): Promise<void> {
  const metricId = `${values.metricType}_${values.dateKey}`;

  const metricReference = doc(
    db,
    "users",
    userId,
    "dailyMetrics",
    metricId,
  );

  await setDoc(
    metricReference,
    {
      metricType: values.metricType,
      dateKey: values.dateKey,
      numericValue:
        values.metricType === "wake_time"
          ? null
          : Number(values.numericValue),
      textValue:
        values.metricType === "wake_time"
          ? values.textValue
          : null,
      unit: metricUnits[values.metricType],
      notes: values.notes.trim(),
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    },
    {
      merge: true,
    },
  );
}

function timestampToDate(value: unknown): Date | null {
  return value instanceof Timestamp ? value.toDate() : null;
}

export function subscribeToDailyMetricsByDate(
  userId: string,
  dateKey: string,
  onMetricsChange: (metrics: DailyMetric[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const metricsReference = collection(
    db,
    "users",
    userId,
    "dailyMetrics",
  );

  const metricsQuery = query(
    metricsReference,
    where("dateKey", "==", dateKey),
  );

  return onSnapshot(
    metricsQuery,
    (snapshot) => {
      const metrics = snapshot.docs.map((metricDocument) => {
        const data = metricDocument.data();

        return {
          id: metricDocument.id,
          metricType: data.metricType as MetricType,
          dateKey: String(data.dateKey ?? ""),
          numericValue:
            typeof data.numericValue === "number"
              ? data.numericValue
              : null,
          textValue:
            typeof data.textValue === "string"
              ? data.textValue
              : null,
          unit: String(data.unit ?? ""),
          notes: String(data.notes ?? ""),
          createdAt:
            timestampToDate(data.createdAt) ?? new Date(),
          updatedAt:
            timestampToDate(data.updatedAt) ?? new Date(),
        };
      });

      onMetricsChange(metrics);
    },
    (error) => {
      onError(error);
    },
  );
}