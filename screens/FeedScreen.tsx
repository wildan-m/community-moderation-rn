import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Animated,
  RefreshControl,
} from "react-native";
import { Listing, fetchListings } from "../lib/listings";
import ListingCard from "../components/ListingCard";
import ReportModal from "./ReportModal";

const CATEGORIES = ["All", "Electronics", "Furniture", "Clothing", "Services"];

interface FeedScreenProps {
  userId: string;
  userEmail: string;
}

export default function FeedScreen({ userId, userEmail }: FeedScreenProps) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [reportTarget, setReportTarget] = useState<Listing | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const bannerOpacity = useRef(new Animated.Value(0)).current;
  const [bannerText, setBannerText] = useState("");

  const loadListings = useCallback(
    async (category: string, showLoader = true) => {
      if (showLoader) setLoading(true);
      try {
        const data = await fetchListings(category);

        // If a filtered category returns no results, auto-switch to "All"
        if (data.length === 0 && category !== "All") {
          setBannerText(
            `No listings in "${category}" — showing all listings`
          );

          // Animate banner in
          Animated.sequence([
            Animated.timing(bannerOpacity, {
              toValue: 1,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.delay(3000),
            Animated.timing(bannerOpacity, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }),
          ]).start();

          setActiveCategory("All");
          const allData = await fetchListings("All");
          setListings(allData);
        } else {
          setListings(data);
        }
      } catch (err) {
        console.error("Failed to load listings:", err);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [bannerOpacity]
  );

  useEffect(() => {
    loadListings(activeCategory);
  }, []);

  function handleCategoryChange(category: string) {
    setActiveCategory(category);
    loadListings(category);
  }

  function handleRefresh() {
    setRefreshing(true);
    loadListings(activeCategory, false);
  }

  function handleReport(listing: Listing) {
    setReportTarget(listing);
    setModalVisible(true);
  }

  function handleReportClose() {
    setModalVisible(false);
    setReportTarget(null);
  }

  function handleReportSuccess() {
    setModalVisible(false);
    setReportTarget(null);
  }

  return (
    <View style={styles.container}>
      {/* Category tabs */}
      <View style={styles.tabBar}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={CATEGORIES}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.tabContent}
          renderItem={({ item }) => {
            const active = item === activeCategory;
            return (
              <TouchableOpacity
                style={[styles.tab, active && styles.tabActive]}
                onPress={() => handleCategoryChange(item)}
                activeOpacity={0.7}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {item}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* Category exhaustion banner */}
      <Animated.View
        style={[styles.banner, { opacity: bannerOpacity }]}
        pointerEvents="none"
      >
        <Text style={styles.bannerText}>{bannerText}</Text>
      </Animated.View>

      {/* Listings */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4F46E5" />
        </View>
      ) : listings.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>No listings available</Text>
        </View>
      ) : (
        <FlatList
          data={listings}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ListingCard listing={item} onReport={handleReport} />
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

      {/* Report modal */}
      <ReportModal
        visible={modalVisible}
        listing={reportTarget}
        reporterId={userId}
        reporterEmail={userEmail}
        onClose={handleReportClose}
        onSuccess={handleReportSuccess}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  tabBar: {
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  tabContent: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
  },
  tabActive: {
    backgroundColor: "#4F46E5",
  },
  tabText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748B",
  },
  tabTextActive: {
    color: "#FFFFFF",
  },
  banner: {
    position: "absolute",
    top: 56,
    left: 16,
    right: 16,
    backgroundColor: "#FEF3C7",
    borderRadius: 8,
    padding: 10,
    zIndex: 10,
    alignItems: "center",
  },
  bannerText: {
    fontSize: 13,
    color: "#92400E",
    fontWeight: "600",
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
