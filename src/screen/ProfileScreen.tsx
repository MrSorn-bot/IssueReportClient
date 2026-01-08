import {
  Text,
  View,
  Image,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import React from "react";
import { AntDesign } from "@expo/vector-icons"; // เหลือแค่ icon ที่ใช้จริง

import styles from "./ProfileScreen.style";
import { COLORS } from "../common";
import { RootStackParamList } from "../navigates/typeRootStack";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack"; // ✅ ใช้ Type นี้ดีกว่า
import { useDispatch, useSelector } from "react-redux";
import { userModel } from "../interfaces";
import { RootState } from "../redux/store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { logoutUser } from "../redux/userAuthSlice";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfileScreen() {
  const dispatch = useDispatch();
  
  // ✅ แก้ Type Navigation ให้ถูกต้อง (จะได้ไม่ต้อง cast as never บ่อยๆ)
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const userData: userModel = useSelector(
    (state: RootState) => state.userAuthStore
  );

  const userLogout = async () => {
    try {
      await AsyncStorage.removeItem("token");
      dispatch(logoutUser());
      
      // Optional: อยากให้เด้งไปหน้าไหนหลัง Logout ก็ใส่ตรงนี้
      // navigation.replace("Login"); 
    } catch (error) {
      console.log("Logout Error: ", error);
    }
  };

  const logout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          onPress: () => console.log("cancel pressed"),
          style: "cancel"
        },
        {
          text: "Continue",
          onPress: () => userLogout(),
          style: "destructive" // สีแดง (iOS)
        },
      ],
      {
        cancelable: true,
      }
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

          {/* --- Name & Role --- */}
          <Text style={styles.name}>
            {userData.id
              ? `${userData.firstName} ${userData.lastName}`
              : "Please login into your account"}
          </Text>
          
          {/* แสดง Role ถ้ามี (Optional) */}
          {userData.id && (
             <Text style={{color: COLORS.gray, textAlign: 'center', marginBottom: 10}}>
                Role: {userData.role}
             </Text>
          )}

          {/* --- Login / Email Button --- */}
          {!userData.id ? (
            <TouchableOpacity onPress={() => navigation.navigate("Login")}>
              <View style={styles.loginBtn}>
                <Text style={styles.menuText}>L O G I N</Text>
              </View>
            </TouchableOpacity>
          ) : (
            <View style={styles.loginBtn}>
              <Text style={styles.menuText}>{userData.email}</Text>
            </View>
          )}

          {/* --- Menu Options (เฉพาะตอน Login แล้ว) --- */}
          {userData.id && (
            <ScrollView style={{ width: '100%', marginTop: 20 }}>
              <View style={styles.menuWrapper}>
                
                {/* 🚀 พื้นที่ว่างสำหรับเมนูใหม่ (Maintenance App)
                   เช่น: "Create Issue", "History", "Change Password"
                */}

                {/* --- Logout Button --- */}
                <TouchableOpacity onPress={() => logout()}>
                  <View style={styles.menuItem(0.2)}>
                    <AntDesign name="logout" color={COLORS.primary} size={24} />
                    <Text style={styles.menuText}>Logout</Text>
                  </View>
                </TouchableOpacity>

              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}