import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
  RefreshControl,
} from "react-native";
import {
  Report,
  ReportStatus,
  fetchReports,
  resolveReport,
} from "../lib/reports";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { softDeleteListing } from "../lib/listings";
import { banUser } from "../lib/users";
import ReportItem from "../components/ReportItem";

const FILTERS: { label: string; value: ReportStatus | undefined }[] = [
  { label: "All", value: undefined },
  { label: "Pending", value: "pending" },
  { label: "Resolved", value: "resolved" },
];

interface AdminScreenProps {
  adminId: string;
}

export default function AdminScreen({ adminId }: AdminScreenProps) {
  const [reports, setReports] = useState<Report[]>([]);
  const [activeFilter, setActiveFilter] = useState<ReportStatus | undefined>(
    undefined
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const loadReports = useCallback(
    async (filter: ReportStatus | undefined, showLoader = true) => {
      if (showLoader) setLoading(true);
      try {
        const data = await fetchReports(filter);
        setReports(data);
      } catch (err) {
        console.error("Failed to load reports:", err);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    loadReports(activeFilter);
  }, [activeFilter, loadReports]);

  function handleFilterChange(filter: ReportStatus | undefined) {
    setActiveFilter(filter);
  }

  function handleRefresh() {
    setRefreshing(true);
    loadReports(activeFilter, false);
  }

  function showAlert(title: string, msg: string) {
    if (Platform.OS === "web") {
      alert(`${title}: ${msg}`);
    } else {
      Alert.alert(title, msg);
    }
  }

  async function handleBan(report: Report) {
    const execute = async () => {
      setActionLoading(true);
      try {
        // Ban the listing author, not the reporter
        const authorId = await getAuthorFromListing(report.listingId);
        if (authorId) {
          await banUser(authorId);
        }
        await resolveReport(report.id, "ban", adminId);
        showAlert("Done", "User has been banned and report resolved.");
        loadReports(activeFilter, false);
      } catch (err: any) {
        showAlert("Error", err?.message ?? "Failed to ban user.");
      } finally {
        setActionLoading(false);
      }
    };

    if (Platform.OS === "web") {
      if (confirm("Ban the user who posted this listing?")) {
        execute();
      }
    } else {
      Alert.alert(
        "Ban User",
        "Ban the user who posted this listing? They will no longer be able to sign in.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Ban", style: "destructive", onPress: execute },
        ]
      );
    }
  }

  async function handleRemove(report: Report) {
    const execute = async () => {
      setActionLoading(true);
      try {
        await softDeleteListing(report.listingId);
        await resolveReport(report.id, "remove", adminId);
        showAlert("Done", "Listing removed and report resolved.");
        loadReports(activeFilter, false);
      } catch (err: any) {
        showAlert("Error", err?.message ?? "Failed to remove listing.");
      } finally {
        setActionLoading(false);
      }
    };

    if (Platform.OS === "web") {
      if (confirm("Remove this listing? It will be hidden from the feed.")) {
        execute();
      }
    } else {
      Alert.alert(
        "Remove Listing",
        "Remove this listing? It will be hidden from the feed.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Remove", style: "destructive", onPress: execute },
        ]
      );
    }
  }

  async function handleDismiss(report: Report) {
    setActionLoading(true);
    try {
      await resolveReport(report.id, "dismiss", adminId);
      loadReports(activeFilter, false);
    } catch (err: any) {
      showAlert("Error", err?.message ?? "Failed to dismiss report.");
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      {/* Filter tabs */}
      <View style={styles.filterBar}>
        {FILTERS.map((f) => {
          const active = f.value === activeFilter;
          return (
            <TouchableOpacity
              key={f.label}
              style={[styles.filterTab, active && styles.filterTabActive]}
              onPress={() => handleFilterChange(f.value)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.filterText,
                  active && styles.filterTextActive,
                ]}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Reports list */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4F46E5" />
        </View>
      ) : reports.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>No reports found</Text>
        </View>
      ) : (
        <FlatList
          data={reports}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ReportItem
              report={item}
              onBan={handleBan}
              onRemove={handleRemove}
              onDismiss={handleDismiss}
              loading={actionLoading}
            />
          )}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#4F46E5"
            />
          }
        />
      )}
    </View>
  );
}

/**
 * Helper to get the author of a listing for banning purposes.
 * We fetch the listing doc directly to find its authorId.
 */
async function getAuthorFromListing(
  listingId: string
): Promise<string | null> {
  try {
    const snap = await getDoc(doc(db, "listings", listingId));
    if (!snap.exists()) return null;
    return snap.data().authorId ?? null;
  } catch {
    return null;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  filterBar: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
  },
  filterTabActive: {
    backgroundColor: "#4F46E5",
  },
  filterText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748B",
  },
  filterTextActive: {
    color: "#FFFFFF",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 15,
    color: "#94A3B8",
  },
  listContent: {
    paddingVertical: 8,
  },
});
