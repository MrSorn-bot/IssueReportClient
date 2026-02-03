import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, StatusBar, Dimensions, Platform } from 'react-native';
import { AntDesign, MaterialIcons, Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

// Import ให้ตรงกับ path ของโปรเจกต์คุณ
import { COLORS } from '../../common'; 
import { RootStackParamList } from '../../navigates/typeRootStack'; 

const { width } = Dimensions.get('window');

export default function AdminDashboardScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // ฟังก์ชันสร้างการ์ดเมนูแบบ Grid
  const renderGridMenu = (title: string, icon: any, routeName: any, color: string, count?: string) => (
    <TouchableOpacity 
      style={styles.gridCard} 
      onPress={() => navigation.navigate(routeName)}
      activeOpacity={0.8}
    >
      <View style={[styles.iconCircle, { backgroundColor: color + '20' }]}> 
        {/* '20' คือค่า Alpha ให้สีจางลง */}
        {icon}
      </View>
      <Text style={styles.cardTitle}>{title}</Text>
      {count && <Text style={styles.cardCount}>{count}</Text>}
      
      {/* Decorative circle at bottom right */}
      <View style={[styles.decorCircle, { backgroundColor: color, opacity: 0.1 }]} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* 1. Header Section */}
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
         
         {/* Background Decoration */}
         <View style={styles.headerCircle} />
      </View>

      {/* 2. Content Section */}
      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>เมนูจัดการระบบ</Text>

        <View style={styles.gridContainer}>
            
            {/* User Management */}
            {renderGridMenu(
              "ผู้ใช้งาน", 
              <FontAwesome5 name="users" size={24} color="#4CAF50" />, 
              "UserListScreen", 
              "#4CAF50",
              "จัดการสมาชิก"
            )}

            {/* Technician */}
            {renderGridMenu(
              "ช่างเทคนิค", 
              <FontAwesome5 name="tools" size={24} color="#2196F3" />, 
              "TechnicianListScreen", 
              "#2196F3",
              "รายชื่อช่าง"
            )}

            {/* Issue List */}
            {renderGridMenu(
              "แจ้งซ่อมทั้งหมด", 
              <MaterialIcons name="report-problem" size={28} color="#FF9800" />, 
              "AdminIssueListScreen", 
              "#FF9800",
              "รายการ"
            )}

            {/* Location */}
            {renderGridMenu(
              "สถานที่", 
              <Ionicons name="location-sharp" size={26} color="#E91E63" />, 
              "LocationListScreen", 
              "#E91E63"
            )}

            {/* Department */}
            {renderGridMenu(
              "แผนกของช่าง", 
              <FontAwesome5 name="building" size={22} color="#9C27B0" />, 
              "DepartmentListScreen", 
              "#9C27B0"
            )}

             {/* Category */}
             {renderGridMenu(
              "หมวดหมู่ปัญหา", 
              <MaterialIcons name="category" size={26} color="#607D8B" />, 
              "IssueCategoryListScreen", 
              "#607D8B"
            )}

        </View>

        {/* Example: Quick Stats or Banner (Optional) */}
       
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  
  // Header Styles
  headerContainer: {
    backgroundColor: COLORS.primary || '#4A90E2', // Fallback color
    paddingBottom: 30,
    paddingHorizontal: 20,
    paddingTop: 10,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 5,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 16, // ปรับให้ใหญ่ขึ้นนิดนึงให้อ่านง่าย
    fontWeight: '500',
    fontFamily: Platform.OS === 'ios' ? 'Thonburi' : 'sans-serif', // เพิ่มเผื่อฟอนต์ไทย
  },
  headerTitle: {
    color: '#fff',
    fontSize: 26,
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'ios' ? 'Thonburi-Bold' : 'sans-serif-medium',
  },
  logoutBtn: {
      backgroundColor: 'rgba(255,255,255,0.2)',
      padding: 10,
      borderRadius: 12,
  },
  headerCircle: {
      position: 'absolute',
      right: -50,
      top: -50,
      width: 200,
      height: 200,
      borderRadius: 100,
      backgroundColor: 'rgba(255,255,255,0.1)',
      zIndex: -1,
  },

  // Content Styles
  scrollContent: {
      padding: 20,
      paddingTop: 25,
  },
  sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#333',
      marginBottom: 15,
      fontFamily: Platform.OS === 'ios' ? 'Thonburi-Bold' : 'sans-serif-medium',
  },

  // Grid Styles
  gridContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
  },
  gridCard: {
      width: (width - 55) / 2, // 2 Columns
      backgroundColor: '#fff',
      borderRadius: 20,
      padding: 20,
      marginBottom: 15,
      alignItems: 'flex-start',
      position: 'relative',
      overflow: 'hidden',
      
      // Shadow
      shadowColor: "#000", 
      shadowOffset: { width: 0, height: 2 }, 
      shadowOpacity: 0.05, 
      shadowRadius: 10, 
      elevation: 2,
  },
  iconCircle: {
      width: 50,
      height: 50,
      borderRadius: 15,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 15,
  },
  cardTitle: {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#333',
      marginBottom: 5,
      fontFamily: Platform.OS === 'ios' ? 'Thonburi-Bold' : 'sans-serif-medium',
  },
  cardCount: {
      fontSize: 12,
      color: '#888',
      fontWeight: '600',
      fontFamily: Platform.OS === 'ios' ? 'Thonburi' : 'sans-serif',
  },
  decorCircle: {
      position: 'absolute',
      right: -20,
      bottom: -20,
      width: 80,
      height: 80,
      borderRadius: 40,
  },

  // Banner Styles
  bannerContainer: {
      flexDirection: 'row',
      backgroundColor: '#fff',
      padding: 20,
      borderRadius: 16,
      alignItems: 'center',
      marginTop: 10,
      marginBottom: 30,
      borderWidth: 1,
      borderColor: '#eee',
  },
  bannerTextContainer: {
      flex: 1,
  },
  bannerTitle: {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#333',
      marginBottom: 4,
      fontFamily: Platform.OS === 'ios' ? 'Thonburi-Bold' : 'sans-serif-medium',
  },
  bannerSubtitle: {
      fontSize: 13,
      color: '#666',
      fontFamily: Platform.OS === 'ios' ? 'Thonburi' : 'sans-serif',
  }
});