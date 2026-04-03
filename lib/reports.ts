import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  addDoc,
  doc,
  updateDoc,
  Timestamp,
  serverTimestamp,
  QueryConstraint,
} from "firebase/firestore";
import { db } from "./firebase";

export type ReportReason =
  | "Fake listing"
  | "Inappropriate content"
  | "Scam"
  | "Spam"
  | "Other";

export type ReportStatus = "pending" | "reviewed" | "resolved";
export type ReportAction = "ban" | "remove" | "dismiss" | null;

export interface Report {
  id: string;
  listingId: string;
  listingTitle: string;
  reporterId: string;
  reporterEmail: string;
  reason: ReportReason;
  details: string;
  status: ReportStatus;
  action: ReportAction;
  reviewedBy: string | null;
  createdAt: Timestamp;
  resolvedAt: Timestamp | null;
}

export async function createReport(data: {
  listingId: string;
  listingTitle: string;
  reporterId: string;
  reporterEmail: string;
  reason: ReportReason;
  details: string;
}): Promise<string> {
  // Check if user already reported this listing
  const existing = await getDocs(
    query(
      collection(db, "reports"),
      where("listingId", "==", data.listingId),
      where("reporterId", "==", data.reporterId)
    )
  );

  if (!existing.empty) {
    throw new Error("You have already reported this listing.");
  }

  const docRef = await addDoc(collection(db, "reports"), {
    ...data,
    status: "pending" as ReportStatus,
    action: null,
    reviewedBy: null,
    createdAt: serverTimestamp(),
    resolvedAt: null,
  });

  return docRef.id;
}

export async function fetchReports(
  statusFilter?: ReportStatus
): Promise<Report[]> {
  const reportsRef = collection(db, "reports");

  const constraints: QueryConstraint[] = [orderBy("createdAt", "desc")];

  if (statusFilter) {
    constraints.unshift(where("status", "==", statusFilter));
  }

  const q = query(reportsRef, ...constraints);
  const snapshot = await getDocs(q);

  return snapshot.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Report, "id">),
  }));
}

export async function resolveReport(
  reportId: string,
  action: ReportAction,
  adminId: string
): Promise<void> {
  const status: ReportStatus =
    action === "dismiss" ? "reviewed" : "resolved";

  await updateDoc(doc(db, "reports", reportId), {
    status,
    action,
    reviewedBy: adminId,
    resolvedAt: serverTimestamp(),
  });
}
