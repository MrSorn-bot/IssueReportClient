import React, { useState } from 'react';
import { 
  View, Text, FlatList, StyleSheet, ActivityIndicator, 
  TouchableOpacity, RefreshControl, Alert 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Redux & API
import { useGetTechniciansQuery } from '../../redux/apis/issueApi';
import { COLORS } from '../../common'; // เช็ค Path ให้ถูก

export default function TechnicianListScreen() {
  const navigation = useNavigation();
  
  // เรียก API ดึงรายชื่อช่าง
  const { data, isLoading, refetch, isFetching } = useGetTechniciansQuery(undefined);
  
  // ดึง array จาก response (โครงสร้างคือ data.result)
  const technicians = data?.result || [];

  const handleAddTechnician = () => {
    // ในอนาคต: ลิงก์ไปหน้า Register ที่ fix role = 'Engineer'
    Alert.alert("Coming Soon", "ฟีเจอร์เพิ่มช่างใหม่กำลังพัฒนา");
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.avatarContainer}>
        <Text style={styles.avatarText}>
          {(item.firstName?.[0] || 'T').toUpperCase()}
        </Text>
      </View>
      <View style={styles.infoContainer}>
        <Text style={styles.name}>{item.firstName} {item.lastName}</Text>
        <Text style={styles.email}>{item.email}</Text>
        <View style={styles.roleBadge}>
            <Text style={styles.roleText}>Engineer</Text>
        </View>
      </View>
      <TouchableOpacity onPress={() => Alert.alert("Info", `User ID: ${item.id}`)}>
        <Ionicons name="information-circle-outline" size={24} color={COLORS.primary} />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>รายชื่อ Engineer ({technicians.length})</Text>
        
        {/* ปุ่มเพิ่มช่าง (มุมขวาบน) */}
        <TouchableOpacity onPress={handleAddTechnician}>
            <Ionicons name="person-add" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Content */}
      {isLoading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={technicians}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={isFetching} onRefresh={refetch} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="people-outline" size={60} color="#ccc" />
              <Text style={styles.emptyText}>ไม่พบรายชื่อช่างในระบบ</Text>
              <Text style={styles.subText}>กรุณาสมัครสมาชิก User ใหม่โดยกำหนด Role เป็น "Engineer" ในฐานข้อมูล</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 15, backgroundColor: '#fff', elevation: 2, shadowColor: '#000', shadowOpacity: 0.1
  },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  
  listContent: { padding: 15 },
  
  // Card Styles
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 12, padding: 15, marginBottom: 12,
    elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1
  },
  avatarContainer: {
    width: 50, height: 50, borderRadius: 25, backgroundColor: COLORS.primary || '#007AFF',
    justifyContent: 'center', alignItems: 'center', marginRight: 15
  },
  avatarText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  infoContainer: { flex: 1 },
  name: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  email: { fontSize: 14, color: '#666', marginBottom: 4 },
  roleBadge: { 
      backgroundColor: '#e3f2fd', alignSelf: 'flex-start', 
      paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 
  },
  roleText: { fontSize: 10, color: '#1565c0', fontWeight: 'bold' },

  // Empty State
  emptyContainer: { alignItems: 'center', marginTop: 60, padding: 20 },
  emptyText: { fontSize: 18, color: '#888', marginTop: 10, fontWeight: 'bold' },
  subText: { fontSize: 14, color: '#aaa', textAlign: 'center', marginTop: 5 }
});