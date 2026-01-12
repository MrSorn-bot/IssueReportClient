//IssueDetailScreen.tsx
import React from 'react';
import { 
  View, Text, Image, ScrollView, StyleSheet, 
  ActivityIndicator, TouchableOpacity, Alert 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSelector } from 'react-redux'; // ✅ 1. Import Redux
import { useNavigation } from '@react-navigation/native'; // ✅ Import Navigation Hook (หรือรับจาก props ก็ได้)

// API & Store
import { useGetIssueByIdQuery, useDeleteIssueMutation } from '../../redux/apis/issueApi';
import { baseUrlAPI } from '../../common/SD';
import { RootState } from '../../redux/store';

export default function IssueDetailScreen({ route, navigation }: any) {
  const { id } = route.params;
  
  // --- Data & State ---
  const { data, isLoading } = useGetIssueByIdQuery(id);
  const [deleteIssue, { isLoading: isDeleting }] = useDeleteIssueMutation(); // ✅ 2. Hook ลบ
  
  // ✅ 3. ดึง User ID ปัจจุบันมาเช็ค
  const userData = useSelector((state: RootState) => state.userAuthStore);
  const currentUserId = userData?.id;

  const issue = data?.result;

  if (isLoading) return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  if (!issue) return <View style={styles.center}><Text>ไม่พบข้อมูล</Text></View>;

  // --- Logic เช็คสิทธิ์ ---
  const isOwner = currentUserId === issue.userId;
  const isPending = issue.status === 'Pending';
  // แสดงปุ่มเมื่อ: เป็นเจ้าของ AND สถานะคือ Pending
  const showActions = isOwner && isPending;

  // --- Handlers ---
  const handleEdit = () => {
    // ส่ง issueId ไปหน้า Create เพื่อเข้าสู่โหมดแก้ไข
    navigation.navigate('IssueCreateScreen', { issueId: issue.id });
  };

  const handleDelete = () => {
    Alert.alert('ยืนยันการลบ', 'ต้องการลบรายการนี้ใช่หรือไม่?', [
      { text: 'ยกเลิก', style: 'cancel' },
      { 
        text: 'ลบ', 
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteIssue(issue.id).unwrap();
            navigation.goBack(); // ลบเสร็จให้ถอยกลับไปหน้า List
          } catch (error) {
            Alert.alert('Error', 'ไม่สามารถลบรายการได้');
          }
        }
      }
    ]);
  };

  const serverUrl = baseUrlAPI.replace('/api', '');

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* รูปภาพ */}
      {issue.imagePath ? (
        <Image 
            source={{ 
                uri: issue.imagePath.startsWith('http') 
                    ? issue.imagePath 
                    : `${serverUrl}/${issue.imagePath}` 
            }} 
            style={styles.image} 
        />
      ) : (
        <View style={styles.noImage}>
            <Ionicons name="image-outline" size={50} color="#ccc" />
            <Text style={{color: '#888', marginTop: 10}}>ไม่มีรูปภาพ</Text>
        </View>
      )}

      <View style={styles.content}>
        <Text style={styles.title}>{issue.title}</Text>
        
        <View style={styles.statusRow}>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(issue.status) }]}>
                <Text style={styles.statusText}>{issue.status}</Text>
            </View>
        </View>
        
        <View style={styles.section}>
            <Text style={styles.label}>รายละเอียด:</Text>
            <Text style={styles.text}>{issue.description}</Text>
        </View>

        <View style={styles.infoBox}>
            <View style={styles.infoRow}>
                <Ionicons name="location-outline" size={18} color="#555" />
                <Text style={styles.infoText}>สถานที่: {issue.locationName}</Text>
            </View>
            <View style={styles.infoRow}>
                <Ionicons name="folder-open-outline" size={18} color="#555" />
                <Text style={styles.infoText}>หมวดหมู่: {issue.categoryName}</Text>
            </View>
            <View style={styles.infoRow}>
                <Ionicons name="calendar-outline" size={18} color="#555" />
                <Text style={styles.infoText}>วันที่: {new Date(issue.createdAt).toLocaleString('th-TH')}</Text>
            </View>
            <View style={styles.infoRow}>
                <Ionicons name="person-outline" size={18} color="#555" />
                <Text style={styles.infoText}>
                    ผู้รับผิดชอบ: {issue.assignedToName || 'ยังไม่ระบุ'}
                </Text>
            </View>
        </View>

        {/* ✅ 4. ปุ่ม Action (แสดงเฉพาะเจ้าของ และสถานะ Pending) */}
        {showActions && (
            <View style={styles.actionContainer}>
                <TouchableOpacity 
                    style={[styles.btn, styles.editBtn]} 
                    onPress={handleEdit}
                    disabled={isDeleting}
                >
                    <Ionicons name="create-outline" size={20} color="#fff" />
                    <Text style={styles.btnText}>แก้ไขข้อมูล</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={[styles.btn, styles.deleteBtn]} 
                    onPress={handleDelete}
                    disabled={isDeleting}
                >
                    {isDeleting ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <Ionicons name="trash-outline" size={20} color="#fff" />
                            <Text style={styles.btnText}>ลบรายการ</Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>
        )}

      </View>
    </ScrollView>
  );
}

const getStatusColor = (status: string) => {
    switch(status) {
        case 'Pending': return '#ff9800';
        case 'Assigned': return '#2196f3';
        case 'InProgress': return '#9c27b0';
        case 'Completed': return '#4caf50';
        case 'Cancelled': return '#f44336';
        default: return '#757575';
    }
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  image: { width: '100%', height: 250, resizeMode: 'cover' },
  noImage: { width: '100%', height: 200, backgroundColor: '#f0f0f0', justifyContent:'center', alignItems:'center' },
  
  content: { padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 10, color: '#333' },
  
  statusRow: { marginBottom: 20, flexDirection: 'row' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  statusText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  
  section: { marginBottom: 25 },
  label: { fontWeight: 'bold', fontSize: 16, marginBottom: 8, color: '#333' },
  text: { fontSize: 16, lineHeight: 24, color: '#555' },
  
  infoBox: { backgroundColor: '#f8f9fa', padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#eee' },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8 },
  infoText: { fontSize: 15, color: '#444' },

  // Styles ปุ่ม
  actionContainer: { marginTop: 30, flexDirection: 'row', gap: 15 },
  btn: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 12, borderRadius: 10, gap: 8 },
  editBtn: { backgroundColor: '#007AFF' },
  deleteBtn: { backgroundColor: '#FF3B30' },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});