import {
  Text,
  View,
  Image,
  TouchableOpacity,
  Alert,
  ScrollView,
  StyleSheet,
  Dimensions,
  StatusBar,
} from "react-native";
import React from "react";
import { AntDesign, MaterialCommunityIcons, Ionicons, FontAwesome5 } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useDispatch, useSelector } from "react-redux";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Import Configs & Redux
import { COLORS } from "../common";
import { SD_Roles } from "../common/SD";
import { RootStackParamList } from "../navigates/typeRootStack";
import { userModel } from "../interfaces";
import { RootState } from "../redux/store";
import { logoutUser } from "../redux/userAuthSlice";

// Import API
import issueApi from "../redux/apis/issueApi";
import issueCategoryApi from "../redux/apis/issueCategoryApi";
import locationApi from "../redux/apis/locationApi";

const { width } = Dimensions.get("window");

// ✅ กำหนดสีม่วงอ่อนที่เราต้องการใช้
const LIGHT_PURPLE_BG = "#F3E5F5"; // หรือลอง #EDE7F6, #D1C4E9 ตามชอบ
const DARK_PURPLE_TEXT = "#5E35B1"; // สีข้อความเข้มเพื่อให้ตัดกับพื้นหลังอ่อน

export default function ProfileScreen() {
  const dispatch = useDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const userData: userModel = useSelector((state: RootState) => state.userAuthStore);

  // --- LOGIC ---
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
      "ลงชื่อออก",
      "คุณต้องการออกจากระบบใช่หรือไม่?",
      [
        { text: "ยกเลิก", style: "cancel" },
        { text: "ยืนยัน", onPress: () => userLogout(), style: "destructive" },
      ],
      { cancelable: true }
    );
  };

  // Helper สำหรับสร้างปุ่มเมนู
  const MenuItem = ({ icon, color, label, onPress, subLabel }: any) => (
    <TouchableOpacity style={styles.menuRow} onPress={onPress}>
      <View style={[styles.iconContainer, { backgroundColor: `${color}15` }]}>
        {icon}
      </View>
      <View style={styles.menuTextContainer}>
        <Text style={styles.menuLabel}>{label}</Text>
        {subLabel && <Text style={styles.menuSubLabel}>{subLabel}</Text>}
      </View>
      <MaterialCommunityIcons name="chevron-right" size={24} color="#C4C4C4" />
    </TouchableOpacity>
  );

  // ✅ RENDER MENU
  const renderRoleBasedMenu = () => {
    const role = userData.role;

    return (
      <View style={styles.menuSection}>
        {/* ================= ADMIN ZONE ================= */}
        {role === SD_Roles.ADMIN && (
          <View style={styles.menuGroup}>
            <Text style={styles.sectionHeader}>ADMINISTRATION</Text>
            <View style={styles.cardContainer}>
              <MenuItem
                icon={<MaterialCommunityIcons name="view-dashboard" size={22} color={COLORS.primary} />}
                color={COLORS.primary}
                label="Admin Dashboard"
                subLabel="จัดการระบบและผู้ใช้งาน"
                onPress={() => navigation.navigate("AdminDashboardScreen")}
              />
            </View>
          </View>
        )}

        {/* ================= ENGINEER ZONE ================= */}
        {role === SD_Roles.ENGINEER && (
          <View style={styles.menuGroup}>
            <Text style={styles.sectionHeader}>WORKPLACE</Text>
            <View style={styles.cardContainer}>
              <MenuItem
                icon={<FontAwesome5 name="tools" size={20} color="#FF9800" />}
                color="#FF9800"
                label="Engineer Dashboard"
                subLabel="รายการงานซ่อมและสถานะงาน"
                onPress={() => navigation.navigate("EngineerDashboardScreen" as any)}
              />
            </View>
          </View>
        )}

        {/* ================= GENERAL ZONE ================= */}
        <View style={styles.menuGroup}>
          <Text style={styles.sectionHeader}>GENERAL</Text>
          <View style={styles.cardContainer}>
            <TouchableOpacity style={styles.logoutRow} onPress={logout}>
              <View style={[styles.iconContainer, { backgroundColor: "#FFEBEE" }]}>
                <AntDesign name="logout" size={20} color="#D32F2F" />
              </View>
              <Text style={styles.logoutLabel}>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* ✅ ปรับ StatusBar ให้เข้ากับพื้นหลังสีอ่อน */}
      <StatusBar barStyle="dark-content" backgroundColor={LIGHT_PURPLE_BG} />
      
      <ScrollView 
        contentContainerStyle={{ paddingBottom: 40 }} 
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
      >
        {/* ✅ HEADER แบบเรียบๆ บนพื้นหลังสีม่วงอ่อน */}
        <View style={styles.flatHeaderContainer}>
          <Text style={styles.appTitle}>Maintenance System</Text>
          <Text style={styles.appSubtitle}>จัดการงานแจ้งซ่อมอย่างมืออาชีพ</Text>
        </View>

        {/* --- PROFILE CARD (FLOATING) --- */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <Image
              source={require("../Images/profile.jpeg")}
              style={styles.avatar}
            />
          </View>

          <View style={styles.profileInfo}>
            {userData.id ? (
              <>
                <Text style={styles.userName}>
                  {userData.firstName} {userData.lastName}
                </Text>
                <Text style={styles.userEmail}>{userData.email}</Text>
                
                {/* Role Badge */}
                <View style={styles.roleBadge}>
                  <MaterialCommunityIcons name="shield-account" size={14} color={COLORS.white} style={{marginRight: 4}} />
                  <Text style={styles.roleText}>{userData.role}</Text>
                </View>
              </>
            ) : (
              <TouchableOpacity onPress={() => navigation.navigate("Login")} style={styles.loginButton}>
                <Text style={styles.loginButtonText}>เข้าสู่ระบบ (Login)</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* --- MENU LIST --- */}
        {userData.id && renderRoleBasedMenu()}

        {/* --- FOOTER VERSION --- */}

      </ScrollView>
    </View>
  );
}

// ================= STYLES =================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    // ✅ ใช้สีพื้นหลังม่วงอ่อนทั้งหมด
    backgroundColor: LIGHT_PURPLE_BG, 
  },
  scrollView: {
    flex: 1,
  },
  
  // ✅ Styles ใหม่สำหรับ Header แบบเรียบ
  flatHeaderContainer: {
    alignItems: 'center',
    paddingTop: 60, // พื้นที่สำหรับ Status Bar ด้านบน
    paddingBottom: 20,
  },
  appTitle: {
    color: DARK_PURPLE_TEXT, // เปลี่ยนสีข้อความให้เข้มขึ้น
    fontSize: 22,
    fontWeight: 'bold',
  },
  appSubtitle: {
    color: '#7E57C2', // สีม่วงกลางๆ
    fontSize: 14,
    marginTop: 5,
  },
  
  // Profile Card Style
  profileCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    // ✅ ลด marginTop ลงเพราะไม่มี Header โค้งๆ แล้ว
    marginTop: 10, 
    borderRadius: 16,
    paddingVertical: 25,
    paddingHorizontal: 20,
    alignItems: 'center',
    // Shadow
    shadowColor: "#5E35B1", // เปลี่ยนสีเงาเป็นโทนม่วงให้เข้ากัน
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    marginBottom: 20,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 15,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 4,
    borderColor: '#FFF', 
  },
  profileInfo: {
    alignItems: 'center',
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 12,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    // ✅ เปลี่ยนสี Badge เป็นโทนม่วง (หรือจะใช้ COLORS.primary เหมือนเดิมก็ได้)
    backgroundColor: DARK_PURPLE_TEXT, 
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  roleText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  loginButton: {
    backgroundColor: DARK_PURPLE_TEXT, // ปรับสีปุ่มให้เข้า Theme
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 25,
  },
  loginButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
  },

  // Menu Section Styles
  menuSection: {
    paddingHorizontal: 20,
  },
  menuGroup: {
    marginBottom: 20,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: 'bold',
    // ✅ เปลี่ยนสีหัวข้อ Section เป็นโทนม่วง
    color: '#9575CD', 
    marginBottom: 10,
    marginLeft: 10,
    letterSpacing: 1,
  },
  cardContainer: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: "#5E35B1", // เงาโทนม่วง
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F3E5F5', // เส้นคั่นสีม่วงอ่อนจางๆ
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuLabel: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  menuSubLabel: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  
  // Logout Specific
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 15,
  },
  logoutLabel: {
    fontSize: 16,
    color: '#D32F2F', // สีแดง
    fontWeight: '600',
  },

  // Version Footer
  versionText: {
    textAlign: 'center',
    color: '#B39DDB', // สีม่วงจางๆ
    fontSize: 12,
    marginTop: 10,
  }
});