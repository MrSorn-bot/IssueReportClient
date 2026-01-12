// src/screens/user/IssueHistoryScreen.tsx
import React from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';

// API & Components
import { useGetMyIssuesQuery } from '../../redux/apis/issueApi';
import IssueCard from '../../components/issue/IssueCard';

export default function IssueHistoryScreen({ navigation }: any) {
  // 1. เช็ค Login เหมือนเดิม
  const userData = useSelector((state: RootState) => state.userAuthStore);
  const isAuthenticated = !!(userData && userData.id);

  // 2. ดึงข้อมูล
  const { data, isLoading } = useGetMyIssuesQuery(undefined, {
    skip: !isAuthenticated,
  });

  // 3. กรองเฉพาะรายการที่เป็น "ประวัติ" (เสร็จสิ้น, ยกเลิก, ปฏิเสธ)
  const historyIssues = data?.result?.filter((item: any) => 
    ['Completed', 'Cancelled', 'Rejected'].includes(item.status)
  ) || [];

  const handleDetailPress = (id: number) => navigation.navigate('IssueDetailScreen', { id });

  if (isLoading) return <ActivityIndicator size="large" style={{ marginTop: 50 }} />;

  return (
    <View style={styles.container}>
      <FlatList
        data={historyIssues}
        keyExtractor={(item: any) => item.id.toString()}
        renderItem={({ item }) => (
          <IssueCard 
            item={item} 
            onPress={() => handleDetailPress(item.id)}
            // หน้าประวัติ ปกติจะแก้ไข/ลบไม่ได้ จึงไม่ส่ง props onEdit/onDelete ไป
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
             <Ionicons name="time-outline" size={50} color="#ccc"/>
             <Text style={styles.emptyText}>ไม่มีประวัติการแจ้งซ่อม</Text>
          </View>
        }
        contentContainerStyle={{ padding: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9' },
  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyText: { color: '#999', marginTop: 10, fontSize: 16 }
});