import {
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "./firebase";

export type UserRole = "user" | "admin";

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  banned: boolean;
}

export async function signIn(
  email: string,
  password: string
): Promise<AppUser> {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const appUser = await getUserProfile(credential.user.uid);
  if (!appUser) {
    throw new Error("User profile not found in Firestore.");
  }
  if (appUser.banned) {
    await firebaseSignOut(auth);
    throw new Error("This account has been banned.");
  }
  return appUser;
}

export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}

export async function getUserProfile(
  uid: string
): Promise<AppUser | null> {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    uid,
    email: data.email ?? "",
    displayName: data.displayName ?? "",
    role: data.role ?? "user",
    banned: data.banned ?? false,
  };
}

export function subscribeToAuth(
  callback: (user: User | null) => void
): () => void {
  return onAuthStateChanged(auth, callback);
}
