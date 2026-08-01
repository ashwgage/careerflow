import {
  addDoc,
  collection,
  deleteDoc,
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
import type { CreateTaskFormValues } from "@/schemas/task";
import type { Task, TaskPriority, TaskStatus } from "@/types/task";

export async function createTask(
  userId: string,
  values: CreateTaskFormValues,
): Promise<void> {
  const tasksReference = collection(
    db,
    "users",
    userId,
    "tasks",
  );

  const dueDate = values.dueDate
    ? Timestamp.fromDate(new Date(`${values.dueDate}T12:00:00`))
    : null;

  await addDoc(tasksReference, {
    title: values.title.trim(),
    description: values.description.trim(),
    status: values.status,
    priority: values.priority,
    dueDate,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    completedAt: null,
  });
}

export async function completeTask(
  userId: string,
  taskId: string,
): Promise<void> {
  const taskReference = doc(
    db,
    "users",
    userId,
    "tasks",
    taskId,
  );

  await updateDoc(taskReference, {
    status: "completed",
    completedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function reopenTask(
  userId: string,
  taskId: string,
): Promise<void> {
  const taskReference = doc(
    db,
    "users",
    userId,
    "tasks",
    taskId,
  );

  await updateDoc(taskReference, {
    status: "todo",
    completedAt: null,
    updatedAt: serverTimestamp(),
  });
}

export async function updateTask(
  userId: string,
  taskId: string,
  values: CreateTaskFormValues,
): Promise<void> {
  const taskReference = doc(
    db,
    "users",
    userId,
    "tasks",
    taskId,
  );

  const dueDate = values.dueDate
    ? Timestamp.fromDate(new Date(`${values.dueDate}T12:00:00`))
    : null;

  await updateDoc(taskReference, {
    title: values.title.trim(),
    description: values.description.trim(),
    status: values.status,
    priority: values.priority,
    dueDate,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteTask(
  userId: string,
  taskId: string,
): Promise<void> {
  const taskReference = doc(
    db,
    "users",
    userId,
    "tasks",
    taskId,
  );

  await deleteDoc(taskReference);
}

function timestampToDate(value: unknown): Date | null {
  return value instanceof Timestamp ? value.toDate() : null;
}

export function subscribeToTasks(
  userId: string,
  onTasksChange: (tasks: Task[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const tasksReference = collection(
    db,
    "users",
    userId,
    "tasks",
  );

  const tasksQuery = query(
    tasksReference,
    orderBy("createdAt", "desc"),
  );

  return onSnapshot(
    tasksQuery,
    (snapshot) => {
      const tasks = snapshot.docs.map((taskDocument) => {
        const data = taskDocument.data();

        return {
          id: taskDocument.id,
          title: String(data.title ?? ""),
          description: String(data.description ?? ""),
          status: data.status as TaskStatus,
          priority: data.priority as TaskPriority,
          dueDate: timestampToDate(data.dueDate),
          createdAt:
            timestampToDate(data.createdAt) ?? new Date(),
          updatedAt:
            timestampToDate(data.updatedAt) ?? new Date(),
          completedAt: timestampToDate(data.completedAt),
        };
      });

      onTasksChange(tasks);
    },
    (error) => {
      onError(error);
    },
  );
}