import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, StatusBar, Dimensions, Platform } from 'react-native';
import { AntDesign, MaterialIcons, Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Config
import { COLORS } from '../../common'; 

const { width } = Dimensions.get('window');

export default function AdminDashboardScreen() {
  const navigation = useNavigation<any>();

  // --- ฟังก์ชันสร้างเมนูแบบ Grid ---
  const renderGridMenu = (title: string, icon: any, routeName: any, color: string, count?: string) => (
    <TouchableOpacity 
      style={styles.gridCard} 
      onPress={() => navigation.navigate(routeName)}
      activeOpacity={0.8}
    >
      <View style={[styles.iconCircle, { backgroundColor: color + '20' }]}> 
        {icon}
      </View>
      <Text style={styles.cardTitle}>{title}</Text>
      {count && <Text style={styles.cardCount}>{count}</Text>}
      {/* วงกลมตกแต่งพื้นหลัง Card */}
      <View style={[styles.decorCircle, { backgroundColor: color, opacity: 0.1 }]} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary || '#4A90E2'} />
      
      {/* --- Header Section --- */}
      <View style={styles.headerContainer}>
         <SafeAreaView>
            <View style={styles.headerContent}>
                <View>
                    <Text style={styles.headerSubtitle}>ยินดีต้อนรับ,</Text>
                    <Text style={styles.headerTitle}>ผู้ดูแลระบบ</Text>
                </View>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.logoutBtn}>
                    <AntDesign name="logout" size={20} color="#fff" />
                </TouchableOpacity>
            </View>
         </SafeAreaView>
         <View style={styles.headerCircle} />
      </View>

      {/* --- Main Content --- */}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>เมนูจัดการระบบ</Text>

        <View style={styles.gridContainer}>
            
            {/* 📊 รายงาน (เพิ่มใหม่) */}
            {renderGridMenu(
              "รายงานการประเมิน", 
              <Ionicons name="bar-chart" size={26} color="#7E57C2" />, 
              "AdminReportScreen", 
              "#7E57C2",
              "สรุปภาพรวมบริการ"
            )}

            {/* 🛠️ งานซ่อม */}
            {renderGridMenu(
              "แจ้งซ่อมทั้งหมด", 
              <MaterialIcons name="report-problem" size={28} color="#FF9800" />, 
              "AdminIssueGroupScreen", 
              "#FF9800",
              "จัดการงานซ่อม"
            )}

            {/* 👥 ผู้ใช้งาน */}
            {renderGridMenu(
              "ผู้ใช้งาน", 
              <FontAwesome5 name="users" size={24} color="#4CAF50" />, 
              "UserListScreen", 
              "#4CAF50",
              "จัดการสมาชิก"
            )}

            {/* 🔧 ช่างเทคนิค */}
            {renderGridMenu(
              "ช่างเทคนิค", 
              <FontAwesome5 name="tools" size={24} color="#2196F3" />, 
              "TechnicianListScreen", 
              "#2196F3",
              "รายชื่อช่าง"
            )}

            {/* 📍 สถานที่ */}
            {renderGridMenu(
              "สถานที่", 
              <Ionicons name="location-sharp" size={26} color="#E91E63" />, 
              "LocationListScreen", 
              "#E91E63",
              "จุดเกิดเหตุ"
            )}

            {/* 🏢 แผนก */}
            {renderGridMenu(
              "แผนกของช่าง", 
              <FontAwesome5 name="building" size={22} color="#9C27B0" />, 
              "DepartmentListScreen", 
              "#9C27B0",
              "โครงสร้างทีม"
            )}

             {/* 📂 หมวดหมู่ */}
             {renderGridMenu(
              "หมวดหมู่ปัญหา", 
              <MaterialIcons name="category" size={26} color="#607D8B" />, 
              "IssueCategoryListScreen", 
              "#607D8B",
              "ประเภทงานซ่อม"
            )}

        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  headerContainer: {
    backgroundColor: COLORS.primary || '#4A90E2',
    paddingBottom: 30, paddingHorizontal: 20, paddingTop: 10,
    borderBottomLeftRadius: 30, borderBottomRightRadius: 30,
    overflow: 'hidden', position: 'relative',
    elevation: 5,
  },
  headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  headerSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 16, fontWeight: '500' },
  headerTitle: { color: '#fff', fontSize: 26, fontWeight: 'bold' },
  logoutBtn: { backgroundColor: 'rgba(255,255,255,0.2)', padding: 10, borderRadius: 12 },
  headerCircle: { position: 'absolute', right: -50, top: -50, width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.1)', zIndex: -1 },
  scrollContent: { padding: 20, paddingTop: 25 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 15 },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gridCard: {
      width: (width - 55) / 2, backgroundColor: '#fff', borderRadius: 20, padding: 20, marginBottom: 15,
      alignItems: 'flex-start', position: 'relative', overflow: 'hidden',
      elevation: 2,
  },
  iconCircle: { width: 50, height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 5 },
  cardCount: { fontSize: 12, color: '#888', fontWeight: '600' },
  decorCircle: { position: 'absolute', right: -20, bottom: -20, width: 80, height: 80, borderRadius: 40 },
});