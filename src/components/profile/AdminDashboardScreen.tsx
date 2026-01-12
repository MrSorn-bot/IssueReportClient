import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { AntDesign } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

// Import ให้ตรงกับ path ของโปรเจกต์คุณ
import { COLORS } from '../../common'; 
import { RootStackParamList } from '../../navigates/typeRootStack'; 

export default function AdminDashboardScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // ฟังก์ชันช่วยสร้างปุ่มเมนู (จะได้ไม่ต้องเขียนซ้ำหลายรอบ)
  const renderAdminMenu = (title: string, iconName: any, routeName: any, description: string) => (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => navigation.navigate(routeName)}
    >
      <View style={styles.iconContainer}>
        <AntDesign name={iconName} size={28} color={COLORS.primary} />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
      <AntDesign name="right" size={20} color="#ccc" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <AntDesign name="arrowleft" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Admin Dashboard</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionLabel}>System Management</Text>

        {/* 1. Location */}
        {renderAdminMenu(
          "Location Management", 
          "environment", 
          "LocationListScreen", 
          "จัดการรายชื่อสถานที่"
        )}

        {/* 2. Department */}
        {renderAdminMenu(
          "Department Management", 
          "team", 
          "DepartmentListScreen", 
          "จัดการแผนก/หน่วยงาน"
        )}

        {/* 3. Category */}
        {renderAdminMenu(
          "Category Management", 
          "folder", 
          "IssueCategoryListScreen", 
          "จัดการหมวดหมู่ปัญหา"
        )}

        {/* 4. Technician */}
        {renderAdminMenu(
          "Technician List", 
          "tool", 
          "TechnicianListScreen", 
          "รายชื่อช่างซ่อม"
        )}
                {renderAdminMenu(
          "IssueList Management", 
          "tool", 
          "AdminIssueListScreen", 
          "รายชื่อช่างซ่อม"
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: { 
    flexDirection: 'row', alignItems: 'center', padding: 15, backgroundColor: '#fff',
    borderBottomWidth: 1, borderBottomColor: '#eee' 
  },
  backBtn: { marginRight: 15, padding: 5 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  content: { padding: 20 },
  sectionLabel: { fontSize: 14, color: '#888', marginBottom: 15, fontWeight: '600' },
  
  // Card Style
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 12, padding: 20, marginBottom: 15,
    // เงา (Shadow)
    elevation: 3, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 4
  },
  iconContainer: { 
    width: 50, height: 50, borderRadius: 25, backgroundColor: '#eef2ff',
    justifyContent: 'center', alignItems: 'center', marginRight: 15 
  },
  textContainer: { flex: 1 },
  title: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  description: { fontSize: 12, color: '#666' }
});