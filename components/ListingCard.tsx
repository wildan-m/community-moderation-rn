import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { Listing } from "../lib/listings";

interface ListingCardProps {
  listing: Listing;
  onReport: (listing: Listing) => void;
}

export default function ListingCard({ listing, onReport }: ListingCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.imagePlaceholder}>
        {listing.imageUrl ? (
          <Image
            source={{ uri: listing.imageUrl }}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <MaterialIcons name="image" size={48} color="#CBD5E1" />
        )}
      </View>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.titleArea}>
            <Text style={styles.title} numberOfLines={1}>
              {listing.title}
            </Text>
            <Text style={styles.category}>{listing.category}</Text>
          </View>
          <TouchableOpacity
            onPress={() => onReport(listing)}
            style={styles.menuButton}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <MaterialIcons name="more-vert" size={22} color="#64748B" />
          </TouchableOpacity>
        </View>
        <Text style={styles.description} numberOfLines={2}>
          {listing.description}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    overflow: "hidden",
  },
  imagePlaceholder: {
    height: 160,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  content: {
    padding: 14,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  titleArea: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1E293B",
  },
  category: {
    fontSize: 12,
    color: "#4F46E5",
    fontWeight: "600",
    marginTop: 2,
  },
  description: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 6,
    lineHeight: 18,
  },
  menuButton: {
    padding: 4,
  },
});
