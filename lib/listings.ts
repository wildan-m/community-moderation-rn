import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  doc,
  updateDoc,
  Timestamp,
  QueryConstraint,
} from "firebase/firestore";
import { db } from "./firebase";

export interface Listing {
  id: string;
  title: string;
  description: string;
  category: string;
  authorId: string;
  imageUrl: string;
  deleted: boolean;
  createdAt: Timestamp;
}

export async function fetchListings(
  category?: string
): Promise<Listing[]> {
  const listingsRef = collection(db, "listings");

  const constraints: QueryConstraint[] = [
    where("deleted", "==", false),
    orderBy("createdAt", "desc"),
  ];

  if (category && category !== "All") {
    constraints.unshift(where("category", "==", category));
  }

  const q = query(listingsRef, ...constraints);
  const snapshot = await getDocs(q);

  return snapshot.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Listing, "id">),
  }));
}

export async function softDeleteListing(listingId: string): Promise<void> {
  await updateDoc(doc(db, "listings", listingId), { deleted: true });
}
