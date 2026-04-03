import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { createReport, ReportReason } from "../lib/reports";
import { Listing } from "../lib/listings";

const REASONS: ReportReason[] = [
  "Fake listing",
  "Inappropriate content",
  "Scam",
  "Spam",
  "Other",
];

interface ReportModalProps {
  visible: boolean;
  listing: Listing | null;
  reporterId: string;
  reporterEmail: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ReportModal({
  visible,
  listing,
  reporterId,
  reporterEmail,
  onClose,
  onSuccess,
}: ReportModalProps) {
  const [selectedReason, setSelectedReason] = useState<ReportReason | null>(
    null
  );
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);

  function reset() {
    setSelectedReason(null);
    setDetails("");
  }

  function handleClose() {
    reset();
    onClose();
  }

  async function handleSubmit() {
    if (!selectedReason || !listing) return;

    setLoading(true);
    try {
      await createReport({
        listingId: listing.id,
        listingTitle: listing.title,
        reporterId,
        reporterEmail,
        reason: selectedReason,
        details: details.trim(),
      });

      reset();
      onSuccess();

      if (Platform.OS === "web") {
        alert("Report submitted. Thank you for helping keep the community safe.");
      } else {
        Alert.alert(
          "Report Submitted",
          "Thank you for helping keep the community safe."
        );
      }
    } catch (err: any) {
      const msg = err?.message ?? "Failed to submit report.";
      if (Platform.OS === "web") {
        alert(msg);
      } else {
        Alert.alert("Error", msg);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Report Listing</Text>
            <TouchableOpacity onPress={handleClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <MaterialIcons name="close" size={24} color="#64748B" />
            </TouchableOpacity>
          </View>

          {listing && (
            <Text style={styles.listingName} numberOfLines={1}>
              {listing.title}
            </Text>
          )}

          <Text style={styles.label}>Select a reason</Text>
          <View style={styles.reasons}>
            {REASONS.map((reason) => {
              const active = selectedReason === reason;
              return (
                <TouchableOpacity
                  key={reason}
                  style={[styles.reasonChip, active && styles.reasonChipActive]}
                  onPress={() => setSelectedReason(reason)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.reasonText,
                      active && styles.reasonTextActive,
                    ]}
                  >
                    {reason}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Additional details (optional)</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Provide any additional context..."
            placeholderTextColor="#94A3B8"
            multiline
            numberOfLines={3}
            maxLength={500}
            value={details}
            onChangeText={setDetails}
          />

          <TouchableOpacity
            style={[
              styles.submitButton,
              (!selectedReason || loading) && styles.submitDisabled,
            ]}
            onPress={handleSubmit}
            disabled={!selectedReason || loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.submitText}>Submit Report</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#1E293B",
  },
  listingName: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 8,
  },
  reasons: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 20,
  },
  reasonChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
    borderWidth: 1.5,
    borderColor: "#F1F5F9",
  },
  reasonChipActive: {
    backgroundColor: "#EEF2FF",
    borderColor: "#4F46E5",
  },
  reasonText: {
    fontSize: 13,
    color: "#475569",
    fontWeight: "500",
  },
  reasonTextActive: {
    color: "#4F46E5",
    fontWeight: "700",
  },
  textArea: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    padding: 14,
    fontSize: 14,
    color: "#1E293B",
    textAlignVertical: "top",
    minHeight: 80,
    marginBottom: 20,
  },
  submitButton: {
    backgroundColor: "#EF4444",
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
  },
  submitDisabled: {
    opacity: 0.5,
  },
  submitText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
