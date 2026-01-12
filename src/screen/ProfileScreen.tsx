import {
  Text,
  View,
  Image,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import React from "react";
import { AntDesign } from "@expo/vector-icons";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import styles from "./ProfileScreen.style";
import { COLORS } from "../common";
import { RootStackParamList } from "../navigates/typeRootStack";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useDispatch, useSelector } from "react-redux";
import { userModel } from "../interfaces";
import { RootState } from "../redux/store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { logoutUser } from "../redux/userAuthSlice";
import { SafeAreaView } from "react-native-safe-area-context";
import { SD_Roles } from "../common/SD";

// Import API
import issueApi from "../redux/apis/issueApi";
import issueCategoryApi from "../redux/apis/issueCategoryApi";
import locationApi from "../redux/apis/locationApi";

export default function ProfileScreen() {
  const dispatch = useDispatch();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const userData: userModel = useSelector(
    (state: RootState) => state.userAuthStore
  );

  // ฟังก์ชัน Logout
  const userLogout = async () => {
    try {
      await AsyncStorage.removeItem("token");
      dispatch(logoutUser());
      dispatch(issueApi.util.resetApiState());
      dispatch(issueCategoryApi.util.resetApiState());
      dispatch(locationApi.util.resetApiState());
      
      navigation.reset({
        index: 0,
        routes: [{ name: "Login" }],
      });
    } catch (error) {
      console.log("Logout Error: ", error);
    }
  };

  const logout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Continue", onPress: () => userLogout(), style: "destructive" },
      ],
      { cancelable: true }
    );
  };

  // ✅ ฟังก์ชันสำหรับเรนเดอร์เมนูตาม Role
  const renderRoleBasedMenu = () => {
    const role = userData.role; // สมมติว่า role คือ "Admin", "Technician", "User"

    return (
      <>
        {/* ==================================================== */}
        {/* 1. เมนูสำหรับ ADMIN (ผู้ดูแลระบบ) เท่านั้น */}
        {/* ==================================================== */}
        {role === SD_Roles.ADMIN && (
          <View>
            <Text style={{ marginLeft: 20, marginBottom: 10, color: '#999', fontSize: 12 }}>
              Management (Admin)
            </Text>
                        <TouchableOpacity onPress={() => navigation.navigate("AdminDashboardScreen")}>
              <View style={styles.menuItem(0.2)}>
                <AntDesign name="environment" color={COLORS.primary} size={24} />
                <Text style={styles.menuText}>Admin Dashboard</Text>
              </View>
            </TouchableOpacity>
  
            
            <View style={{ height: 1, backgroundColor: '#eee', marginVertical: 10 }} />
          </View>
        )}

        {/* ==================================================== */}
        {/* 2. เมนูสำหรับ TECHNICIAN (ช่างซ่อม) */}
        {/* ==================================================== */}
        {role === SD_Roles.ENGINEER && (
          <View>
             {/* ใส่เมนูเฉพาะของช่างที่นี่ เช่น "งานของฉัน" */}
             {/* ตัวอย่าง (ถ้ามีหน้าจอ MyJobs): */}
             {/* <TouchableOpacity onPress={() => navigation.navigate("MyJobScreen")}>
               <View style={styles.menuItem(0.2)}>
                 <AntDesign name="calendar" color={COLORS.primary} size={24} />
                 <Text style={styles.menuText}>งานที่ได้รับมอบหมาย</Text>
               </View>
             </TouchableOpacity> 
             */}
          </View>
        )}

        {/* ==================================================== */}
        {/* 3. เมนูสำหรับ USER (ผู้ใช้งานทั่วไป) หรือ ทุกคน */}
        {/* ==================================================== */}
        {/* เมนูที่ทุกคนเห็น (Common Menu) */}
        
        {/* ตัวอย่าง: แก้ไขโปรไฟล์ (ถ้ามี) */}
        {/* <TouchableOpacity onPress={() => console.log("Edit Profile")}>
          <View style={styles.menuItem(0.2)}>
            <AntDesign name="user" color={COLORS.primary} size={24} />
            <Text style={styles.menuText}>Edit Profile</Text>
          </View>
        </TouchableOpacity> 
        */}

        {/* ปุ่ม Logout (ทุกคนต้องมี) */}
        <TouchableOpacity onPress={() => logout()}>
          <View style={styles.menuItem(0.2)}>
            <AntDesign name="logout" color={COLORS.primary} size={24} />
            <Text style={styles.menuText}>Logout</Text>
          </View>
        </TouchableOpacity>
      </>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>
      <View style={styles.container}>
        {/* --- Header Image --- */}
        <View style={{ width: "100%" }}>
          <Image source={require("../Images/space.jpg")} style={styles.cover} />
        </View>

        <View style={styles.profileContainer}>
          {/* --- Profile Image --- */}
          <Image
            source={require("../Images/profile.jpeg")}
            style={styles.profile}
          />

          {/* --- Name --- */}
          <Text style={styles.name}>
            {userData.id
              ? `${userData.firstName} ${userData.lastName}`
              : "Please login into your account"}
          </Text>

          {/* --- Role Badge (แสดง Role ให้ชัดเจน) --- */}
          {userData.id && (
            <View style={{ 
              backgroundColor: '#f0f0f0', 
              paddingHorizontal: 10, 
              paddingVertical: 4, 
              borderRadius: 10,
              alignSelf: 'center',
              marginBottom: 10 
            }}>
              <Text style={{ color: COLORS.gray, fontSize: 12, fontWeight: 'bold' }}>
                {userData.role}
              </Text>
            </View>
          )}

          {/* --- Login Button (กรณีไม่ได้ Login) --- */}
          {!userData.id ? (
            <TouchableOpacity onPress={() => navigation.navigate("Login")}>
              <View style={styles.loginBtn}>
                <Text style={styles.menuText}>L O G I N</Text>
              </View>
            </TouchableOpacity>
          ) : (
             // แสดง Email แทนปุ่ม Login
            <View style={styles.loginBtn}>
              <Text style={styles.menuText}>{userData.email}</Text>
            </View>
          )}

          {/* --- Menu Options --- */}
          {userData.id && (
            <ScrollView style={{ width: "100%", marginTop: 20 }}>
              <View style={styles.menuWrapper}>
                
                {/* ✅ เรียกใช้ฟังก์ชันแสดงเมนูตาม Role */}
                {renderRoleBasedMenu()}

              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}