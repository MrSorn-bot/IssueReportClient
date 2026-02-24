import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { RootStackParamList } from "./typeRootStack";
import { StatusBar } from "react-native"; // เพิ่ม StatusBar

// ... imports เดิม ...
import DepartmentListScreen from "../screen/Department/DepartmentListScreen";
import IssueCategoryListScreen from "../screen/IssueCategory/IssueCategoryListScreen";
import IssueCategoryUpsertScreen from "../components/issueCategory/IssueCategoryUpsertScreen";
import LocationUpsertScreen from "../components/location/LocationUpsertScreen";
import TechnicianListScreen from "../screen/Technician/TechnicianListScreen";
import TechnicianUpsertScreen from "../components/technician/TechnicianUpsertScreen";
import UserIssueHomeScreen from "../screen/User/UserIssueHomeScreen";
import IssueCreateScreen from "../components/issue/IssueCreateScreen";
import IssueDetailScreen from "../components/issue/IssueDetailScreen";
import IssueHistoryScreen from "../components/issue/IssueHistoryScreen";
import AdminDashboardScreen from "../components/admin/AdminDashboardScreen";
import AdminIssueDetailScreen from "../components/admin/AdminIssueDetailScreen";
import MapPickerScreen from "../components/map/MapPickerScreen";
import EngineerDashboardScreen from "../components/profile/EngineerDashboardScreen";
import UserListScreen from "../screen/User/UserListScreen";
import { Login, Register } from "../components/profile";
import LocationListScreen from "../screen/Location/LocationListScreen";
import BottomTabNavigation from "./BottomTabNavigation";
import DepartmentUpsertScreen from "../components/department/DepartmentUpsertScreen";
import AdminIssueListScreen from "../components/admin/AdminIssueListScreen";
import LocationSelectionMapScreen from "../components/map/LocationSelectionMapScreen";
import UserCreateUpdateScreen from "../components/issueUpdate/UserCreateUpdateScreen";
import TechnicianDetailScreen from "../components/technician/TechnicianDetailScreen";
import IssueUpdateScreen from "../components/issueUpdate/IssueUpdateScreen";
import TechnicianIssueDetailScreen from "../components/issueUpdate/TechnicianIssueDetailScreen";
import EngineerMyJobsScreen from "../components/issueUpdate/EngineerMyJobsScreen";
import IssueUpdateListScreen from "../components/issueUpdate/IssueUpdateListScreen";
import UserIssueListScreen from "../screen/User/UserIssueListScreen";
import AdminIssueGroupScreen from "../components/admin/AdminIssueGroupScreen";
import IssueUpdateDetailScreen from "../components/issueUpdate/IssueUpdateDetailScreen";
import AdminReportScreen from "../components/admin/AdminReportScreen";
import TechnicianDetailReport from "../components/technician/TechnicianDetailReport";

const Stack = createNativeStackNavigator<RootStackParamList>();

// ✅ กำหนดธีมสีม่วงอ่อนตรงนี้
const THEME_COLORS = {
  headerBackground: "#F3E5F5", // สีม่วงอ่อน (Light Purple)
  headerText: "#6A1B9A",       // สีม่วงเข้ม (Deep Purple) สำหรับตัวหนังสือ
};

export default function StackNavigation() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* ปรับสี StatusBar ให้เข้ากับ Header */}
      <StatusBar barStyle="dark-content" backgroundColor={THEME_COLORS.headerBackground} />

      <Stack.Navigator
        initialRouteName="MainTabs"
        // ✅ ตั้งค่า Header Global ตรงนี้ทีเดียว ทุกหน้าจะได้ธีมเดียวกัน
        screenOptions={{
          headerStyle: {
            backgroundColor: THEME_COLORS.headerBackground,
          },
          headerTintColor: THEME_COLORS.headerText, // สีปุ่ม Back และ Title
          headerTitleStyle: {
            fontWeight: "bold",
            fontSize: 18,
          },
          headerTitleAlign: "center", // จัดชื่อกลางหน้าจอ
          headerShadowVisible: false, // ลบเส้นเงาใต้ Header เพื่อความคลีน
         headerBackTitle: "", // ลบข้อความ "Back" ข้างปุ่มย้อนกลับ
        }}
      >
        {/* --- Tab หลัก (Footer อยู่ในไฟล์นี้) --- */}
        <Stack.Screen
          name="MainTabs"
          component={BottomTabNavigation}
          options={{ headerShown: false }}
        />

        {/* --- Authentication --- */}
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

        {/* --- Screens ที่ต้องการ Header ม่วงอ่อน (Inherit จาก screenOptions) --- */}
        
        {/* 1. กลุ่ม User */}
        <Stack.Screen 
          name="UserIssueHomeScreen" 
          component={UserIssueHomeScreen} 
          options={{ title: 'แจ้งปัญหา' }} 
        />
        <Stack.Screen
          name="IssueCreateScreen"
          component={IssueCreateScreen}
          options={{ title: "แจ้งซ่อมใหม่" }}
        />
        <Stack.Screen
          name="IssueDetailScreen"
          component={IssueDetailScreen}
          options={{ title: "รายละเอียดงาน" }}
        />
        <Stack.Screen
          name="IssueHistoryScreen"
          component={IssueHistoryScreen}
          options={{ title: "ประวัติการแจ้งซ่อม" }}
        />
        <Stack.Screen
          name="UserIssueListScreen"
          component={UserIssueListScreen}
          options={{ title: "รายการแจ้งซ่อมของฉัน" }} 
        />
        <Stack.Screen
          name="UserCreateUpdateScreen"
          component={UserCreateUpdateScreen}
          options={{ title: "อัปเดตงาน" }}
        />

        {/* 2. กลุ่ม Admin / Engineer */}
        <Stack.Screen
          name="AdminDashboardScreen"
          component={AdminDashboardScreen}
          options={{ title: "Admin Dashboard" }}
        />
        <Stack.Screen
          name="AdminIssueListScreen"
          component={AdminIssueListScreen}
          options={{ title: "รายการงานทั้งหมด" }}
        />
        <Stack.Screen
          name="AdminIssueDetailScreen"
          component={AdminIssueDetailScreen}
          options={{ title: "จัดการงานซ่อม" }}
        />
        <Stack.Screen
          name="AdminIssueGroupScreen"
          component={AdminIssueGroupScreen}
          options={{ title: "กลุ่มงานซ่อม" }}
        />
        <Stack.Screen
          name="EngineerMyJobsScreen"
          component={EngineerMyJobsScreen}
          options={{ headerShown: false  }}
        />
        <Stack.Screen
          name="IssueUpdateListScreen"
          component={IssueUpdateListScreen}
          options={{ headerShown: false }}
        />

        {/* 3. กลุ่มจัดการข้อมูล Master Data (Admin) */}
        <Stack.Screen
          name="LocationListScreen"
          component={LocationListScreen}
          options={{ title: "จัดการสถานที่" }} // เปิด Header ให้ admin กดกลับได้ง่าย
        />
        <Stack.Screen
          name="DepartmentListScreen"
          component={DepartmentListScreen}
          options={{ title: "จัดการแผนก" }}
        />
        <Stack.Screen
          name="IssueCategoryListScreen"
          component={IssueCategoryListScreen}
          options={{ title: "จัดการหมวดหมู่" }}
        />
        <Stack.Screen
          name="TechnicianListScreen"
          component={TechnicianListScreen}
          options={{ title: "จัดการช่าง" }}
        />
        
        {/* 4. กลุ่ม Upsert (ฟอร์ม) */}
        <Stack.Screen
          name="IssueCategoryUpsertScreen"
          component={IssueCategoryUpsertScreen}
          options={{ title: "ข้อมูลหมวดหมู่" }}
        />
        <Stack.Screen
          name="DepartmentUpsertScreen"
          component={DepartmentUpsertScreen}
          options={{ title: "ข้อมูลแผนก" }}
        />
        <Stack.Screen
          name="LocationUpsertScreen"
          component={LocationUpsertScreen}
          options={{ title: "ข้อมูลสถานที่" }}
        />
        <Stack.Screen
          name="TechnicianUpsertScreen"
          component={TechnicianUpsertScreen}
          options={{ headerShown: false }}
        />

        {/* 5. กลุ่ม Map & Picker */}
        <Stack.Screen
          name="MapPickerScreen"
          component={MapPickerScreen}
          options={{ title: "เลือกพิกัด" }}
        />
        <Stack.Screen
          name="LocationSelectionMapScreen"
          component={LocationSelectionMapScreen}
          options={{ title: "ระบุตำแหน่ง" }}
        />

        {/* 6. หน้าที่ซ่อน Header (Custom UI เอง) */}
        <Stack.Screen
          name="EngineerDashboardScreen"
          component={EngineerDashboardScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="UserListScreen"
          component={UserListScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="TechnicianDetailScreen"
          component={TechnicianDetailScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="IssueUpdateScreen"
          component={IssueUpdateScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="TechnicianIssueDetailScreen"
          component={TechnicianIssueDetailScreen}
          options={{ headerShown: false }}
        />
                <Stack.Screen
          name="TechnicianDetailReport"
          component={TechnicianDetailReport}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="IssueUpdateDetailScreen"
          component={IssueUpdateDetailScreen}
          options={{ headerShown: false }}
        />
<Stack.Screen 
    name="AdminReportScreen" 
    component={AdminReportScreen} 
    options={{ headerShown: false }} 
/>
      </Stack.Navigator>
    </GestureHandlerRootView>
  );
}