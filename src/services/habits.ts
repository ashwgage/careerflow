import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  type Unsubscribe,
} from "firebase/firestore";

import { db } from "@/lib/firebase/client";
import type { CreateHabitFormValues } from "@/schemas/habit";
import type {
  Habit,
  HabitFrequency,
  Weekday,
} from "@/types/habit";

export async function createHabit(
  userId: string,
  values: CreateHabitFormValues,
): Promise<void> {
  const habitsReference = collection(
    db,
    "users",
    userId,
    "habits",
  );

  const startDate = Timestamp.fromDate(
    new Date(`${values.startDate}T12:00:00`),
  );

  await addDoc(habitsReference, {
    title: values.title.trim(),
    description: values.description.trim(),
    targetValue:
      values.targetValue === ""
        ? null
        : Number(values.targetValue),
    unit: values.unit.trim(),
    frequency: values.frequency,
    selectedDays:
      values.frequency === "selected_days"
        ? values.selectedDays
        : [],
    startDate,
    active: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function archiveHabit(
  userId: string,
  habitId: string,
): Promise<void> {
  const habitReference = doc(
    db,
    "users",
    userId,
    "habits",
    habitId,
  );

  await updateDoc(habitReference, {
    active: false,
    updatedAt: serverTimestamp(),
  });
}

export async function reactivateHabit(
  userId: string,
  habitId: string,
): Promise<void> {
  const habitReference = doc(
    db,
    "users",
    userId,
    "habits",
    habitId,
  );

  await updateDoc(habitReference, {
    active: true,
    updatedAt: serverTimestamp(),
  });
}

function timestampToDate(value: unknown): Date | null {
  return value instanceof Timestamp ? value.toDate() : null;
}

export function subscribeToHabits(
  userId: string,
  onHabitsChange: (habits: Habit[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const habitsReference = collection(
    db,
    "users",
    userId,
    "habits",
  );

  const habitsQuery = query(
    habitsReference,
    orderBy("createdAt", "desc"),
  );

  return onSnapshot(
    habitsQuery,
    (snapshot) => {
      const habits = snapshot.docs.map((habitDocument) => {
        const data = habitDocument.data();

        return {
          id: habitDocument.id,
          title: String(data.title ?? ""),
          description: String(data.description ?? ""),
          targetValue:
            typeof data.targetValue === "number"
              ? data.targetValue
              : null,
          unit: String(data.unit ?? ""),
          frequency: data.frequency as HabitFrequency,
          selectedDays: Array.isArray(data.selectedDays)
            ? (data.selectedDays as Weekday[])
            : [],
          startDate:
            timestampToDate(data.startDate) ?? new Date(),
          active: Boolean(data.active),
          createdAt:
            timestampToDate(data.createdAt) ?? new Date(),
          updatedAt:
            timestampToDate(data.updatedAt) ?? new Date(),
        };
      });

      onHabitsChange(habits);
    },
    (error) => {
      onError(error);
    },
  );
}