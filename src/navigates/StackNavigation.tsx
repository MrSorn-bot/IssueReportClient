import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { RootStackParamList } from "./typeRootStack";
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
import AdminDashboardScreen from "../components/profile/AdminDashboardScreen";
import AdminIssueDetailScreen from "../components/issue/AdminIssueDetailScreen";
import MapPickerScreen from "../components/map/MapPickerScreen";
import EngineerDashboardScreen from "../components/profile/EngineerDashboardScreen";
import UserListScreen from "../screen/User/UserListScreen";
import { Login, Register } from "../components/profile";
import LocationListScreen from "../screen/Location/LocationListScreen";
import BottomTabNavigation from "./BottomTabNavigation";
import DepartmentUpsertScreen from "../components/department/DepartmentUpsertScreen";
import AdminIssueListScreen from "../screen/Issue/AdminIssueListScreen";
import LocationSelectionMapScreen from "../components/map/LocationSelectionMapScreen";
import UserCreateUpdateScreen from "../components/user/UserCreateUpdateScreen";
import TechnicianDetailScreen from "../components/technician/TechnicianDetailScreen";
import IssueUpdateScreen from "../components/issueUpdate/IssueUpdateScreen";
import TechnicianIssueDetailScreen from "../components/issueUpdate/TechnicianIssueDetailScreen";
import EngineerMyJobsScreen from "../components/issueUpdate/EngineerMyJobsScreen";
import IssueUpdateListScreen from "../components/issueUpdate/IssueUpdateListScreen";
import UserIssueListScreen from "../screen/User/UserIssueListScreen";
const Stack = createNativeStackNavigator<RootStackParamList>();

export default function StackNavigation() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack.Navigator initialRouteName="MainTabs">
        {/* Tab หลัก */}
        <Stack.Screen
          name="MainTabs"
          component={BottomTabNavigation}
          options={{ headerShown: false }}
        />

        {/* Login / Register */}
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

        {/* ✅ 2. เพิ่มหน้า LocationListScreen ตรงนี้ */}
        <Stack.Screen
          name="LocationListScreen"
          component={LocationListScreen}
          options={{
            headerShown: false, // ปิด Header ของ Stack เพราะในไฟล์ LocationListScreen คุณทำ Header เองแล้ว
          }}
        />
        <Stack.Screen
          name="DepartmentListScreen"
          component={DepartmentListScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="IssueCategoryListScreen"
          component={IssueCategoryListScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="IssueCategoryUpsertScreen"
          component={IssueCategoryUpsertScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="DepartmentUpsertScreen"
          component={DepartmentUpsertScreen}
          options={{ headerShown: false }}
        />
         <Stack.Screen
          name="LocationUpsertScreen"
          component={LocationUpsertScreen}
          options={{ headerShown: false }}
        />
                 <Stack.Screen
          name="TechnicianListScreen"
          component={TechnicianListScreen}
          options={{ headerShown: false }}
        />
                 <Stack.Screen
          name="TechnicianUpsertScreen"
          component={TechnicianUpsertScreen}
          options={{ headerShown: false }}
        />
        
        <Stack.Screen 
        name="UserIssueHomeScreen" 
        component={UserIssueHomeScreen} 
        options={{ title: 'บริการแจ้งซ่อม',headerBackVisible: false }} // headerLeft: null เพื่อซ่อนปุ่ม back ในหน้าแรก
      />
      <Stack.Screen 
        name="IssueCreateScreen" 
        component={IssueCreateScreen} 
        options={{ title: 'แจ้งซ่อมใหม่' }} 
      />
      <Stack.Screen 
        name="IssueDetailScreen" 
        component={IssueDetailScreen} 
        options={{ title: 'รายละเอียดงาน' }} 
      />
<Stack.Screen 
    name="IssueHistoryScreen" 
    component={IssueHistoryScreen} 
    options={{ title: 'ประวัติการแจ้งซ่อม' }} 
/>
<Stack.Screen 
    name="AdminDashboardScreen" 
    component={AdminDashboardScreen} 
    options={{ title: 'Admin Dashboard' }} 
/>
<Stack.Screen 
    name="AdminIssueListScreen" 
    component={AdminIssueListScreen} 
    options={{ title: 'Admin Dashboard' }} 
/>
<Stack.Screen 
    name="AdminIssueDetailScreen" 
    component={AdminIssueDetailScreen} 
    options={{ title: 'รายละเอียดงาน' }} 
/>
<Stack.Screen 
    name="MapPickerScreen" 
    component={MapPickerScreen} 
    options={{ title: 'เลือกพิกัด' }} 
/>
<Stack.Screen 
    name="LocationSelectionMapScreen" 
    component={LocationSelectionMapScreen} 
    options={{ title: 'เลือกพิกัด' }} 
/>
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
    name="UserCreateUpdateScreen" 
    component={UserCreateUpdateScreen} 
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
          name="EngineerMyJobsScreen" 
          component={EngineerMyJobsScreen} 
          options={{ title: 'งานของฉัน' }} // หรือ headerShown: false ถ้าในไฟล์ Screen มี Header เองแล้ว
        />
<Stack.Screen 
          name="TechnicianIssueDetailScreen" 
          component={TechnicianIssueDetailScreen} 
          options={{ headerShown: false }} 
        />
        <Stack.Screen 
            name="IssueUpdateListScreen" 
            component={IssueUpdateListScreen} 
            options={{ title: 'ประวัติการซ่อม' }} // หรือ headerShown: false ถ้าในหน้ามี Header เอง
        />
        <Stack.Screen 
    name="UserIssueListScreen" 
    component={UserIssueListScreen} 
    options={{ headerShown: false }} // เราทำ Header เองแล้วในไฟล์
/>
      </Stack.Navigator>
    </GestureHandlerRootView>
  );
}
