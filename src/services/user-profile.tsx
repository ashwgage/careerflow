import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import type { User } from "firebase/auth";

import { db } from "@/lib/firebase/client";

export async function ensureUserProfile(user: User): Promise<void> {
  const userReference = doc(db, "users", user.uid);
  const userSnapshot = await getDoc(userReference);

  if (userSnapshot.exists()) {
    await setDoc(
      userReference,
      {
        displayName: user.displayName ?? "",
        email: user.email ?? "",
        photoUrl: user.photoURL ?? null,
        updatedAt: serverTimestamp(),
      },
      {
        merge: true,
      },
    );

    return;
  }

  await setDoc(userReference, {
    displayName: user.displayName ?? "",
    email: user.email ?? "",
    photoUrl: user.photoURL ?? null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}