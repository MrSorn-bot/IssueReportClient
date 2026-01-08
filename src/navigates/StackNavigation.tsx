import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { RootStackParamList } from "./typeRootStack";

// Import หน้าจอต่างๆ
import { Login, Register } from "../components/profile";
// ถ้ามีหน้าอื่นๆ ก็ Import มาใส่ตรงนี้ได้เลย

// Import Tab Navigation
import BottomTabNavigation from "./BottomTabNavigation"; 

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function StackNavigation() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* ตั้ง MainTabs เป็นหน้าแรก */}
      <Stack.Navigator initialRouteName="MainTabs">
        
        {/* 1. ใส่ Tab เข้าไปเป็นหน้าหลัก (Home, Profile อยู่ในนี้) */}
        <Stack.Screen
          name="MainTabs"
          component={BottomTabNavigation}
          options={{ headerShown: false }}
        />

        {/* 2. ใส่หน้า Login/Register ไว้ที่นี่ เพื่อให้เรียกใช้ได้จากทุกที่ */}
        <Stack.Screen
          name="Login"
          component={Login}
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="Register"
          component={Register}
          options={{ headerShown: false }}
        />

        {/* --- อยากใส่หน้าอื่นเพิ่มแบบโปรเจกต์เก่า ก็ใส่ต่อท้ายได้เลย --- */}
        {/* <Stack.Screen
          name="ShoppingCartScreen"
          component={ShoppingCartScreen}
          options={{ headerShown: false }}
        /> 
        */}

      </Stack.Navigator>
    </GestureHandlerRootView>
  );
}