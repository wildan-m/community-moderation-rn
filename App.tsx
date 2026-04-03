import React, { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import LoginScreen from "./screens/LoginScreen";
import FeedScreen from "./screens/FeedScreen";
import AdminScreen from "./screens/AdminScreen";
import { AppUser, getUserProfile, signOut, subscribeToAuth } from "./lib/auth";

type RootStackParamList = {
  Feed: undefined;
  Admin: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  const [user, setUser] = useState<AppUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToAuth(async (firebaseUser) => {
      if (firebaseUser) {
        const profile = await getUserProfile(firebaseUser.uid);
        setUser(profile);
      } else {
        setUser(null);
      }
      setAuthChecked(true);
    });

    return unsubscribe;
  }, []);

  async function handleLogout() {
    await signOut();
    setUser(null);
  }

  if (!authChecked) {
    return null; // Splash / loading handled by Expo
  }

  if (!user) {
    return (
      <>
        <StatusBar style="dark" />
        <LoginScreen onLogin={() => {}} />
      </>
    );
  }

  const isAdmin = user.role === "admin";

  return (
    <>
      <StatusBar style="dark" />
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: "#FFFFFF", elevation: 0, shadowOpacity: 0 },
            headerTintColor: "#1E293B",
            headerTitleStyle: { fontWeight: "700", fontSize: 18 },
            headerRight: () => (
              <TouchableOpacity
                onPress={handleLogout}
                style={styles.logoutBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <MaterialIcons name="logout" size={20} color="#64748B" />
              </TouchableOpacity>
            ),
          }}
        >
          <Stack.Screen
            name="Feed"
            options={({ navigation }) => ({
              title: "Marketplace",
              headerLeft: isAdmin
                ? () => (
                    <TouchableOpacity
                      onPress={() => navigation.navigate("Admin")}
                      style={styles.adminBtn}
                    >
                      <MaterialIcons name="admin-panel-settings" size={22} color="#4F46E5" />
                      <Text style={styles.adminBtnText}>Admin</Text>
                    </TouchableOpacity>
                  )
                : undefined,
            })}
          >
            {() => (
              <FeedScreen userId={user.uid} userEmail={user.email} />
            )}
          </Stack.Screen>

          {isAdmin && (
            <Stack.Screen name="Admin" options={{ title: "Reports" }}>
              {() => <AdminScreen adminId={user.uid} />}
            </Stack.Screen>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}

const styles = StyleSheet.create({
  logoutBtn: {
    marginRight: 16,
  },
  adminBtn: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 16,
    gap: 4,
  },
  adminBtnText: {
    color: "#4F46E5",
    fontSize: 14,
    fontWeight: "600",
  },
});
