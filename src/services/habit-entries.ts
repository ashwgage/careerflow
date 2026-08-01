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
import type { HabitEntryFormValues } from "@/schemas/habit-entry";
import type { HabitEntry } from "@/types/habit-entry";

export async function saveHabitEntry(
  userId: string,
  habitId: string,
  dateKey: string,
  values: HabitEntryFormValues,
): Promise<void> {
  const entryId = `${habitId}_${dateKey}`;

  const entryReference = doc(
    db,
    "users",
    userId,
    "habitEntries",
    entryId,
  );

  await setDoc(
    entryReference,
    {
      habitId,
      dateKey,
      value: values.value === "" ? null : Number(values.value),
      completed: values.completed,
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

export function subscribeToHabitEntriesByDate(
  userId: string,
  dateKey: string,
  onEntriesChange: (entries: HabitEntry[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const entriesReference = collection(
    db,
    "users",
    userId,
    "habitEntries",
  );

  const entriesQuery = query(
    entriesReference,
    where("dateKey", "==", dateKey),
  );

  return onSnapshot(
    entriesQuery,
    (snapshot) => {
      const entries = snapshot.docs.map((entryDocument) => {
        const data = entryDocument.data();

        return {
          id: entryDocument.id,
          habitId: String(data.habitId ?? ""),
          dateKey: String(data.dateKey ?? ""),
          value:
            typeof data.value === "number"
              ? data.value
              : null,
          completed: Boolean(data.completed),
          notes: String(data.notes ?? ""),
          createdAt:
            timestampToDate(data.createdAt) ?? new Date(),
          updatedAt:
            timestampToDate(data.updatedAt) ?? new Date(),
        };
      });

      onEntriesChange(entries);
    },
    (error) => {
      onError(error);
    },
  );
}