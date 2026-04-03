import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { Report } from "../lib/reports";

interface ReportItemProps {
  report: Report;
  onBan: (report: Report) => void;
  onRemove: (report: Report) => void;
  onDismiss: (report: Report) => void;
  loading: boolean;
}

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  pending: { bg: "#FEF3C7", text: "#92400E" },
  reviewed: { bg: "#DBEAFE", text: "#1E40AF" },
  resolved: { bg: "#D1FAE5", text: "#065F46" },
};

function formatDate(timestamp: { seconds: number } | null): string {
  if (!timestamp) return "N/A";
  return new Date(timestamp.seconds * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ReportItem({
  report,
  onBan,
  onRemove,
  onDismiss,
  loading,
}: ReportItemProps) {
  const statusColor = STATUS_COLORS[report.status] ?? STATUS_COLORS.pending;
  const isPending = report.status === "pending";

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.listingTitle} numberOfLines={1}>
          {report.listingTitle}
        </Text>
        <View style={[styles.badge, { backgroundColor: statusColor.bg }]}>
          <Text style={[styles.badgeText, { color: statusColor.text }]}>
            {report.status.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.detailRow}>
        <MaterialIcons name="person" size={14} color="#64748B" />
        <Text style={styles.detailText}>{report.reporterEmail}</Text>
      </View>

      <View style={styles.detailRow}>
        <MaterialIcons name="flag" size={14} color="#EF4444" />
        <Text style={styles.reasonText}>{report.reason}</Text>
      </View>

      {report.details.length > 0 && (
        <Text style={styles.details} numberOfLines={3}>
          {report.details}
        </Text>
      )}

      <Text style={styles.timestamp}>{formatDate(report.createdAt)}</Text>

      {report.action && (
        <View style={styles.actionTaken}>
          <MaterialIcons name="check-circle" size={14} color="#065F46" />
          <Text style={styles.actionTakenText}>
            Action taken: {report.action}
          </Text>
        </View>
      )}

      {isPending && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.banBtn]}
            onPress={() => onBan(report)}
            disabled={loading}
          >
            <MaterialIcons name="block" size={16} color="#FFF" />
            <Text style={styles.actionBtnText}>Ban User</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.removeBtn]}
            onPress={() => onRemove(report)}
            disabled={loading}
          >
            <MaterialIcons name="delete-outline" size={16} color="#FFF" />
            <Text style={styles.actionBtnText}>Remove</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.dismissBtn]}
            onPress={() => onDismiss(report)}
            disabled={loading}
          >
            <MaterialIcons name="close" size={16} color="#64748B" />
            <Text style={[styles.actionBtnText, { color: "#64748B" }]}>
              Dismiss
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  listingTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1E293B",
    flex: 1,
    marginRight: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  detailText: {
    fontSize: 13,
    color: "#64748B",
  },
  reasonText: {
    fontSize: 13,
    color: "#EF4444",
    fontWeight: "600",
  },
  details: {
    fontSize: 13,
    color: "#475569",
    marginTop: 8,
    lineHeight: 18,
    backgroundColor: "#F8FAFC",
    padding: 10,
    borderRadius: 8,
  },
  timestamp: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 8,
  },
  actionTaken: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 8,
    backgroundColor: "#F0FDF4",
    padding: 8,
    borderRadius: 6,
  },
  actionTakenText: {
    fontSize: 12,
    color: "#065F46",
    fontWeight: "600",
    textTransform: "capitalize",
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  banBtn: {
    backgroundColor: "#DC2626",
  },
  removeBtn: {
    backgroundColor: "#F59E0B",
  },
  dismissBtn: {
    backgroundColor: "#F1F5F9",
  },
  actionBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
});
