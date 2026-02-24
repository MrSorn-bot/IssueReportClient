import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, FontAwesome5, MaterialIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { PieChart } from "react-native-chart-kit";
import { useSelector } from "react-redux"; // ✅ Import useSelector

import { COLORS } from "../common"; 
import { RootState } from "../redux/store"; // ✅ Import RootState
import { userModel } from "../interfaces"; // ✅ Import Model

const { width } = Dimensions.get("window");

export default function HomeScreen() {
  const navigation = useNavigation<any>();

  // ✅ ดึงข้อมูล User จาก Redux
  const userData: userModel = useSelector((state: RootState) => state.userAuthStore);
  
  // สร้างชื่อที่จะแสดง (ถ้ามีชื่อจริงแสดงชื่อจริง ถ้าไม่มีแสดง "ผู้ใช้งาน")
  const displayName = userData.id 
    ? `${userData.firstName} ${userData.lastName}` 
    : "ผู้ใช้งาน";

  // Mock Data: ข้อมูลสถานะงาน
  const stats = [
    { 
      name: "รอดำเนินการ", 
      count: 5, 
      color: "#FF9800", 
      icon: "time-outline",
      legendFontColor: "#7F7F7F", 
      legendFontSize: 12 
    },
    { 
      name: "กำลังซ่อม", 
      count: 3, 
      color: "#2196F3", 
      icon: "construct-outline",
      legendFontColor: "#7F7F7F", 
      legendFontSize: 12 
    },
    { 
      name: "เสร็จสิ้น", 
      count: 12, 
      color: "#4CAF50", 
      icon: "checkmark-circle-outline",
      legendFontColor: "#7F7F7F", 
      legendFontSize: 12 
    },
    { 
      name: "ยกเลิก", 
      count: 2, 
      color: "#F44336", 
      icon: "close-circle-outline",
      legendFontColor: "#7F7F7F", 
      legendFontSize: 12 
    },
    { 
      name: "ถูกปฏิเสธ", 
      count: 1, 
      color: "#607D8B", 
      icon: "alert-circle-outline",
      legendFontColor: "#7F7F7F", 
      legendFontSize: 12 
    },
  ];

  const chartData = stats.map(item => ({
    name: item.name,
    population: item.count,
    color: item.color,
    legendFontColor: item.legendFontColor,
    legendFontSize: item.legendFontSize
  }));

  // ฟังก์ชันไปหน้าแจ้งซ่อม
  const handleCreateIssue = () => {
      // ✅ เปลี่ยน 'CreateIssueScreen' เป็นชื่อหน้าที่คุณตั้งไว้ใน Navigator
      navigation.navigate("UserIssueHomeScreen"); 
  };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F9F9F9" }}>
      <StatusBar barStyle="dark-content" backgroundColor="#F9F9F9" />
      
      {/* 1. Header Section */}
      <View style={styles.header}>
        <View>
          {/* ✅ แสดงชื่อจริงจาก Redux */}
          <Text style={styles.greeting}>สวัสดี, {displayName} 👋</Text>
          <Text style={styles.subGreeting}>พบปัญหาอะไร แจ้งเราได้เลย!</Text>
        </View>
        <TouchableOpacity style={styles.profileBtn} onPress={() => navigation.navigate("ProfileScreen")}>
           <Image 
              source={require("../Images/profile.jpeg")} 
              style={styles.profileImg} 
           />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        
        {/* ❌ ลบ Search Bar ออกแล้ว */}

        {/* 2. Hero Banner (Create New Issue) */}
        <View style={styles.heroContainer}>
            <View style={styles.heroTextContainer}>
                <Text style={styles.heroTitle}>แจ้งปัญหาใหม่</Text>
                <Text style={styles.heroSubtitle}>เครื่องใช้ไฟฟ้า, ประปา, อาคาร</Text>
                
                {/* ✅ ปุ่มกดแล้วไปหน้าแจ้งซ่อม */}
                <TouchableOpacity style={styles.createBtn} onPress={handleCreateIssue}>
                    <Text style={styles.createBtnText}>แจ้งซ่อมทันที</Text>
                </TouchableOpacity>
            </View>
            <FontAwesome5 name="tools" size={60} color="rgba(255,255,255,0.3)" style={{ position: 'absolute', right: 20, bottom: 20 }} />
        </View>

        {/* 3. Status Overview Cards */}
        <Text style={styles.sectionTitle}>สถานะงานของคุณ</Text>
        <View style={styles.statsContainer}>
            {stats.map((item, index) => (
                <View key={index} style={styles.statCard}>
                    <View style={[styles.iconBox, { backgroundColor: item.color + '20' }]}>
                        <Ionicons name={item.icon as any} size={22} color={item.color} />
                    </View>
                    <Text style={styles.statCount}>{item.count}</Text>
                    <Text style={styles.statLabel}>{item.name}</Text>
                </View>
            ))}
        </View>

        {/* 4. Pie Chart Section */}
        <View style={styles.chartSection}>
             <Text style={styles.sectionTitle}>สัดส่วนงานทั้งหมด</Text>
             <View style={styles.chartCard}>
                <PieChart
                  data={chartData}
                  width={width - 40}
                  height={220}
                  chartConfig={{
                    backgroundColor: "#ffffff",
                    backgroundGradientFrom: "#ffffff",
                    backgroundGradientTo: "#ffffff",
                    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                  }}
                  accessor={"population"}
                  backgroundColor={"transparent"}
                  paddingLeft={"15"}
                  center={[0, 0]} 
                  absolute 
                />
             </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginTop: 10,
    marginBottom: 20,
  },
  greeting: { fontSize: 20, fontWeight: "bold", color: "#333" },
  subGreeting: { fontSize: 14, color: "#888", marginTop: 2 },
  profileBtn: { 
    shadowColor: "#000", shadowOffset: {width:0,height:2}, shadowOpacity:0.1, shadowRadius:4, elevation:3 
  },
  profileImg: { width: 45, height: 45, borderRadius: 25, borderWidth: 2, borderColor: "#fff" },

  // Hero Banner
  heroContainer: {
    backgroundColor: COLORS.primary || "#6200EE", 
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    height: 150,
    flexDirection: 'row',
    marginBottom: 25,
    shadowColor: COLORS.primary || "#6200EE", shadowOffset: {width:0,height:4}, shadowOpacity:0.3, shadowRadius:8, elevation: 5,
    position: 'relative',
    overflow: 'hidden',
  },
  heroTextContainer: { flex: 1, justifyContent: 'center', zIndex: 1 },
  heroTitle: { fontSize: 22, fontWeight: "bold", color: "#fff", marginBottom: 5 },
  heroSubtitle: { fontSize: 14, color: "#E0E0E0", marginBottom: 15 },
  createBtn: {
    backgroundColor: "#fff",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start'
  },
  createBtnText: { color: COLORS.primary || "#6200EE", fontWeight: "bold", fontSize: 12 },

  // Section Title
  sectionTitle: { fontSize: 18, fontWeight: "bold", color: "#333", marginLeft: 20, marginBottom: 15 },

  // Stats Cards (Grid Layout)
  statsContainer: {
    flexDirection: "row",
    flexWrap: "wrap", 
    justifyContent: "flex-start", 
    paddingHorizontal: 20,
    marginBottom: 15,
    gap: 10, 
  },
  statCard: {
    backgroundColor: "#fff",
    width: (width - 40 - 20) / 3, 
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#000", shadowOffset: {width:0,height:2}, shadowOpacity:0.05, shadowRadius:4, elevation: 2,
    marginBottom: 10, 
  },
  iconBox: {
    width: 40, height: 40, borderRadius: 20,
    justifyContent: "center", alignItems: "center",
    marginBottom: 8,
  },
  statCount: { fontSize: 18, fontWeight: "bold", color: "#333" },
  statLabel: { fontSize: 11, color: "#888", textAlign: 'center' },

  // Chart Section
  chartSection: {
    marginTop: 10,
    marginBottom: 20,
  },
  chartCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    borderRadius: 16,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: "#000", shadowOffset: {width:0,height:2}, shadowOpacity:0.05, shadowRadius:5, elevation: 2,
  }
});