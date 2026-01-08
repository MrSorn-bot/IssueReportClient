import { StyleSheet, View } from "react-native";
import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";

// Import Screen ตรงๆ เพื่อแก้ปัญหา Profile โชว์ Home
import HomeScreen from "../screen/HomeScreen";
import ProfileScreen from "../screen/ProfileScreen";

const Tab = createBottomTabNavigator();

export default function BottomTabNavigation() {
  // ดึงข้อมูล User (ถ้าจะใช้ Logic ซ่อน/แสดงปุ่ม)
  const userData = useSelector((state: RootState) => state.userAuthStore);

  return (
    <View style={styles.container}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ color, size }) => {
            let iconName: any;
            if (route.name === "HOME") iconName = "home";
            else if (route.name === "PROFILE") iconName = "person";
            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: "tomato",
          tabBarInactiveTintColor: "gray",
          headerShown: false,
        })}
      >
        <Tab.Screen name="HOME" component={HomeScreen} />
        
        {/* ใส่ Logic เช็ค User แบบโปรเจกต์เก่าได้ตรงนี้ */}
        <Tab.Screen name="PROFILE" component={ProfileScreen} />
      </Tab.Navigator>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    justifyContent: "center",
  },
});