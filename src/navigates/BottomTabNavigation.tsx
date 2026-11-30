import { StyleSheet, View } from "react-native";
import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";

// ✅ แก้ไข Import Path ให้ถูกต้องตามที่อยู่ไฟล์จริง (ถอยกลับ 1 ชั้นไปหา components)
import { useNotification } from "../components/NotificationContext";

// Import Screens
import HomeScreen from "../screen/HomeScreen";
import ProfileScreen from "../screen/ProfileScreen";
import UserIssueHomeScreen from "../screen/User/UserIssueHomeScreen";

const Tab = createBottomTabNavigator();

export default function BottomTabNavigation() {
  const userData = useSelector((state: RootState) => state.userAuthStore);
  
  // ✅ ดึงสถานะจุดแดงจาก Context
  const { hasNewNotification } = useNotification();

  return (
    <View style={styles.container}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ color, size }) => {
            let iconName: any;
            if (route.name === "หน้าหลัก") iconName = "home";
            else if (route.name === "แจ้งปัญหา") iconName = "alert-circle-outline";
            else if (route.name === "โปรไฟล์") iconName = "person";
            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: "tomato",
          tabBarInactiveTintColor: "gray",
          headerShown: false,
        })}
      >
        <Tab.Screen name="หน้าหลัก" component={HomeScreen} />
        
        <Tab.Screen 
          name="แจ้งปัญหา" 
          component={UserIssueHomeScreen} 
          options={{
            // 🔴 แสดงจุดแดง (Badge) หากมีงานอัปเดต
            tabBarBadge: hasNewNotification ? "" : undefined,
            tabBarBadgeStyle: { 
              backgroundColor: "red", 
              minWidth: 10, 
              minHeight: 10, 
              borderRadius: 5,
              marginTop: 4 
            }
          }}
        />

        <Tab.Screen name="โปรไฟล์" component={ProfileScreen} />
      </Tab.Navigator>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
});