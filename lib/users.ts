import { doc, updateDoc, getDoc } from "firebase/firestore";
import { db } from "./firebase";

export async function banUser(userId: string): Promise<void> {
  await updateDoc(doc(db, "users", userId), { banned: true });
}

export async function unbanUser(userId: string): Promise<void> {
  await updateDoc(doc(db, "users", userId), { banned: false });
}

export async function getUserDisplayName(
  userId: string
): Promise<string> {
  const snap = await getDoc(doc(db, "users", userId));
  if (!snap.exists()) return "Unknown User";
  return snap.data().displayName ?? snap.data().email ?? "Unknown User";
}
