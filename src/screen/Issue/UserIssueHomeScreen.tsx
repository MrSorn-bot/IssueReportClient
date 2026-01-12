// src/screens/user/UserIssueHomeScreen.tsx
import React, { useCallback } from 'react';
import { 
  View, Text, FlatList, TouchableOpacity, StyleSheet, 
  ActivityIndicator, Alert 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSelector } from 'react-redux';

import IssueCard from '../../components/issue/IssueCard';
import { useGetMyIssuesQuery, useDeleteIssueMutation } from '../../redux/apis/issueApi';
import { RootState } from '../../redux/store';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function UserIssueHomeScreen({ navigation }: any) {
  
  const userData = useSelector((state: RootState) => state.userAuthStore);
  const isAuthenticated = !!(userData && userData.id); 

  const { data, isLoading, refetch } = useGetMyIssuesQuery(undefined, {
    skip: !isAuthenticated, 
  });
  
  const [deleteIssue] = useDeleteIssueMutation();

  useFocusEffect(
    useCallback(() => {
      if (isAuthenticated) { refetch(); }
    }, [isAuthenticated])
  );

  // ✅ 1. กรองเฉพาะรายการที่ "กำลังดำเนินการ" (Pending, Assigned, InProgress)
  // เพื่อไม่ให้ปนกับรายการที่เสร็จแล้ว
  const activeIssues = data?.result?.filter((item: any) => 
    ['Pending', 'Assigned', 'InProgress'].includes(item.status)
  ) || [];

  const handleCreatePress = () => navigation.navigate('IssueCreateScreen');
  const handleDetailPress = (id: number) => navigation.navigate('IssueDetailScreen', { id });
  const handleEditPress = (id: number) => navigation.navigate('IssueCreateScreen', { issueId: id });
  const handleDeletePress = (id: number) => {
    Alert.alert('ยืนยันการลบ', 'คุณแน่ใจหรือไม่ที่จะลบรายการนี้?', [
      { text: 'ยกเลิก', style: 'cancel' },
      { text: 'ลบ', style: 'destructive', onPress: async () => {
          try { await deleteIssue(id).unwrap(); } catch (error) { Alert.alert('Error', 'ไม่สามารถลบรายการได้'); }
      }}
    ]);
  };

  const ListHeader = () => (
    <SafeAreaView>
    <View style={styles.headerContainer}>
      <Text style={styles.welcomeText}>สวัสดี, ต้องการความช่วยเหลือเรื่องอะไร?</Text>
      
      <TouchableOpacity style={styles.createButton} onPress={handleCreatePress}>
        <View style={styles.iconCircle}>
           <Ionicons name="add" size={30} color="#007AFF" />
        </View>
        <View>
            <Text style={styles.createBtnText}>แจ้งซ่อมใหม่</Text>
            <Text style={styles.createBtnSubText}>แตะเพื่อสร้างรายการ</Text>
        </View>
        <Ionicons name="chevron-forward" size={24} color="#fff" style={{marginLeft: 'auto'}}/>
      </TouchableOpacity>

      {/* ✅ 2. ส่วนหัวข้อ + ปุ่มดูประวัติ */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>รายการแจ้งซ่อม (กำลังดำเนินการ)</Text>
        
        <TouchableOpacity 
            style={styles.historyBtn}
            onPress={() => navigation.navigate('IssueHistoryScreen')} // ไปหน้าประวัติ
        >
            <Text style={styles.historyBtnText}>ดูประวัติ</Text>
            <Ionicons name="arrow-forward" size={14} color="#007AFF" />
        </TouchableOpacity>
      </View>
    </View>
    </SafeAreaView>
  );

  if (!isAuthenticated) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Ionicons name="lock-closed-outline" size={80} color="#ccc" />
        <Text style={styles.errorText}>กรุณาเข้าสู่ระบบเพื่อดูรายการแจ้งซ่อม</Text>
        <TouchableOpacity style={styles.loginButton} onPress={() => navigation.navigate('Login')}>
          <Text style={styles.loginButtonText}>ไปหน้าเข้าสู่ระบบ</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (isLoading) return <ActivityIndicator size="large" style={{ marginTop: 50 }} />;

  return (
    <View style={styles.container}>
      <FlatList
        data={activeIssues} // ✅ ใช้ตัวแปรที่กรองแล้ว
        keyExtractor={(item: any) => item.id.toString()}
        renderItem={({ item }) => (
          <IssueCard 
            item={item} 
            onPress={() => handleDetailPress(item.id)} 
            onEdit={() => handleEditPress(item.id)}
            onDelete={() => handleDeletePress(item.id)}
          />
        )}
        ListHeaderComponent={ListHeader}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
              <Ionicons name="checkbox-outline" size={50} color="#ccc"/>
              <Text style={styles.emptyText}>ไม่มีรายการค้างดำเนินการ</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9' },
  listContent: { padding: 20 },
  headerContainer: { marginBottom: 20 },
  welcomeText: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, color: '#333' },
  
  createButton: {
    backgroundColor: '#007AFF', borderRadius: 15, padding: 20,
    flexDirection: 'row', alignItems: 'center', marginBottom: 25,
    elevation: 4, shadowColor: '#007AFF', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 5,
  },
  iconCircle: {
    width: 50, height: 50, borderRadius: 25, backgroundColor: '#fff', 
    justifyContent: 'center', alignItems: 'center', marginRight: 15
  },
  createBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  createBtnSubText: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },

  // ✅ Style สำหรับ Header + ปุ่ม History
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#555' },
  historyBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  historyBtnText: { color: '#007AFF', fontSize: 14, fontWeight: '600' },

  emptyContainer: { alignItems: 'center', marginTop: 30 },
  emptyText: { color: '#999', marginTop: 10 },
  centerContent: { justifyContent: 'center', alignItems: 'center', flex: 1, padding: 20 },
  errorText: { fontSize: 16, color: '#666', marginVertical: 20 },
  loginButton: { backgroundColor: '#007AFF', paddingHorizontal: 30, paddingVertical: 12, borderRadius: 25 },
  loginButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});