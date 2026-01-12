import React, { useState } from 'react';
import { 
  View, Text, Image, ScrollView, StyleSheet, 
  TouchableOpacity, ActivityIndicator, Alert, Modal, SafeAreaView 
} from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

// API & Config
import { 
  useGetIssueByIdQuery, 
  useUpdateIssueStatusMutation, 
  useDeleteIssueMutation,
  useGetTechniciansQuery 
} from '../../redux/apis/issueApi';
import { baseUrlAPI } from '../../common/SD';

// Constants
const STATUS_OPTIONS = ['Pending', 'Assigned', 'InProgress', 'Completed', 'Cancelled', 'Rejected'];

export default function AdminIssueDetailScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  
  // 🛡️ ป้องกัน Error 1: รับค่า id แบบปลอดภัย (เผื่อ params ส่งมาไม่ครบ)
  const { id } = route.params || {}; 

  // ถ้าไม่มี id (เช่นเข้าผิดทาง) ให้แสดงหน้าว่างๆ หรือ loading
  console.log("DEBUG ID:", id);
console.log("DEBUG TECHS DATA:", JSON.stringify(techsData, null, 2));
  if (!id) {
      return (
          <View style={styles.center}>
              <Text>Error: ไม่พบรหัสงานซ่อม (Missing Issue ID)</Text>
              <TouchableOpacity onPress={() => navigation.goBack()} style={{marginTop:20, padding:10, backgroundColor:'#ccc'}}>
                  <Text>ย้อนกลับ</Text>
              </TouchableOpacity>
          </View>
      );
  }

  // 1. RTK Query Hooks
  const { data, isLoading } = useGetIssueByIdQuery(id);
  const { data: techsData } = useGetTechniciansQuery();
  const [updateStatus, { isLoading: isUpdating }] = useUpdateIssueStatusMutation();
  const [deleteIssue, { isLoading: isDeleting }] = useDeleteIssueMutation();

  // 2. Local State
  const [modalVisible, setModalVisible] = useState(false);
  const [tempStatus, setTempStatus] = useState('');
  const [tempAssignee, setTempAssignee] = useState<string | null>(null);

  const issue = data?.result;
  
  // แปลง URL รูปภาพ
  const serverUrl = baseUrlAPI.replace('/api', '');

  // 3. Handlers
  const handleOpenEdit = () => {
    if (issue) {
      setTempStatus(issue.status);
      setTempAssignee(issue.assignedToId);
      setModalVisible(true);
    }
  };

  const handleSaveUpdate = async () => {
    try {
      const payload = {
        id: issue.id,
        status: tempStatus,
        assignedToId: tempAssignee 
      };
      
      await updateStatus(payload).unwrap();
      
      Alert.alert("สำเร็จ", "บันทึกข้อมูลเรียบร้อย");
      setModalVisible(false);
    } catch (error) {
      console.error(error);
      Alert.alert("ผิดพลาด", "ไม่สามารถอัปเดตข้อมูลได้");
    }
  };

  const handleDelete = () => {
    Alert.alert('ยืนยันการลบ', 'ต้องการลบงานนี้ถาวรหรือไม่?', [
      { text: 'ยกเลิก', style: 'cancel' },
      { 
        text: 'ลบ', 
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteIssue(issue.id).unwrap();
            navigation.goBack(); 
          } catch (error) {
            Alert.alert("Error", "ลบไม่สำเร็จ");
          }
        }
      }
    ]);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending': return '#ff9800';
      case 'Assigned': return '#2196f3';
      case 'InProgress': return '#9c27b0';
      case 'Completed': return '#4caf50';
      case 'Cancelled': return '#f44336';
      default: return '#757575';
    }
  };

  if (isLoading) return <View style={styles.center}><ActivityIndicator size="large" color="#007AFF"/></View>;
  if (!issue) return <View style={styles.center}><Text>ไม่พบข้อมูล</Text></View>;

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: '#fff'}}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        
        {/* --- 1. Image Section --- */}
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
                <Ionicons name="image-outline" size={60} color="#ccc" />
                <Text style={{color:'#888', marginTop:10}}>ไม่มีรูปภาพแนบ</Text>
            </View>
        )}

        <View style={styles.content}>
            {/* Title & Status */}
            <View style={styles.titleRow}>
                <Text style={styles.title}>{issue.title}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(issue.status) }]}>
                    <Text style={styles.statusText}>{issue.status}</Text>
                </View>
            </View>

            {/* Technician Info */}
            <View style={styles.assignBox}>
                <Text style={styles.assignLabel}>ผู้รับผิดชอบงาน (Assignee):</Text>
                <View style={styles.assignRow}>
                    <Ionicons name="person-circle" size={28} color="#007AFF" />
                    <View>
                        <Text style={styles.assignName}>
                            {issue.assignedToName ? issue.assignedToName : "ยังไม่ระบุช่าง"}
                        </Text>
                        {issue.assignedToName && <Text style={styles.assignSub}>Technician</Text>}
                    </View>
                </View>
            </View>

            {/* Details */}
            <Text style={styles.sectionHeader}>รายละเอียดปัญหา</Text>
            <Text style={styles.descText}>{issue.description}</Text>
            <View style={styles.divider} />

            {/* Meta Info */}
            <View style={styles.infoGrid}>
                <InfoItem icon="location" label="สถานที่" value={issue.locationName} />
                <InfoItem icon="folder" label="หมวดหมู่" value={issue.categoryName} />
                <InfoItem icon="calendar" label="วันที่แจ้ง" value={new Date(issue.createdAt).toLocaleDateString('th-TH')} />
                <InfoItem icon="person" label="ผู้แจ้ง" value={issue.userName || 'Unknown'} />
            </View>

            {/* Delete Button */}
            <TouchableOpacity 
                style={styles.deleteBtn} 
                onPress={handleDelete}
                disabled={isDeleting}
            >
                 {isDeleting ? <ActivityIndicator color="#d32f2f"/> : (
                    <>
                        <Ionicons name="trash-outline" size={20} color="#d32f2f" />
                        <Text style={styles.deleteText}>ลบรายการนี้ (Delete)</Text>
                    </>
                 )}
            </TouchableOpacity>

        </View>
      </ScrollView>

      {/* --- Floating Action Button --- */}
      <TouchableOpacity style={styles.fab} onPress={handleOpenEdit}>
          <MaterialIcons name="edit" size={24} color="#fff" />
          <Text style={styles.fabText}>จัดการงาน</Text>
      </TouchableOpacity>

      {/* --- MODAL EDIT --- */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
                <Text style={styles.modalHeader}>แก้ไขงาน #{issue.id}</Text>
                
                <ScrollView style={{maxHeight: 400}}>
                    {/* Status */}
                    <Text style={styles.sectionLabel}>สถานะ (Status):</Text>
                    <View style={styles.statusGrid}>
                        {STATUS_OPTIONS.map((status, index) => (
                            <TouchableOpacity
                                key={`${status}-${index}`} 
                                style={[
                                    styles.statusOption, 
                                    tempStatus === status && { backgroundColor: getStatusColor(status), borderColor: getStatusColor(status) }
                                ]}
                                onPress={() => setTempStatus(status)}
                            >
                                <Text style={[styles.statusTextOption, tempStatus === status && {color:'#fff'}]}>
                                    {status}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Technician */}
                    <Text style={styles.sectionLabel}>มอบหมายช่าง (Assign To):</Text>
                    <View style={styles.techList}>
                         <TouchableOpacity 
                            style={[styles.techItem, !tempAssignee && styles.techItemSelected]}
                            onPress={() => setTempAssignee(null)}
                         >
                            <Text style={!tempAssignee ? {color:'#fff'} : {color:'#333'}}>-- ไม่ระบุช่าง --</Text>
                         </TouchableOpacity>

                         {/* 🛡️ ลูปรายชื่อช่างแบบปลอดภัยที่สุด */}
                         {techsData?.result?.map((tech: any, index: number) => {
                             
                             // 🛡️ เช็คกันตาย 1: ถ้า tech เป็น null ให้ข้าม
                             if (!tech) return null;

                             // 🛡️ เช็คกันตาย 2: หา ID ที่แท้จริง (ลองทั้ง id และ userId)
                             const techId = tech?.id || tech?.userId; 

                             // ถ้าไม่มี ID เลยจริงๆ ให้ข้าม (ไม่เรนเดอร์)
                             if (!techId) return null;

                             return (
                                 <TouchableOpacity
                                    // 🛡️ ใส่ Key ที่ไม่ซ้ำแน่นอน
                                    key={techId}
                                    style={[styles.techItem, tempAssignee === techId && styles.techItemSelected]}
                                    onPress={() => setTempAssignee(techId)}
                                 >
                                    <View style={{flexDirection:'row', justifyContent:'space-between'}}>
                                        <Text style={tempAssignee === techId ? {color:'#fff'} : {color:'#333'}}>
                                            {tech.firstName || ''} {tech.lastName || ''}
                                        </Text>
                                        <Text style={{fontSize:12, color: tempAssignee === techId ? '#eee' : '#888'}}>
                                            ({tech.specialization || 'General'})
                                        </Text>
                                    </View>
                                 </TouchableOpacity>
                             );
                         })}
                    </View>
                </ScrollView>

                <View style={styles.modalActions}>
                    <TouchableOpacity style={[styles.modalBtn, styles.cancelBtn]} onPress={() => setModalVisible(false)}>
                        <Text style={styles.btnTextCancel}>ยกเลิก</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.modalBtn, styles.saveBtn]} onPress={handleSaveUpdate}>
                         {isUpdating ? <ActivityIndicator color="#fff"/> : <Text style={styles.btnTextSave}>บันทึก</Text>}
                    </TouchableOpacity>
                </View>
            </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

// Helper Component
const InfoItem = ({ icon, label, value }: any) => (
    <View style={styles.infoRow}>
        <View style={{flexDirection:'row', alignItems:'center', width: 100}}>
            <Ionicons name={icon} size={18} color="#666" style={{marginRight:5}} />
            <Text style={styles.infoLabel}>{label}:</Text>
        </View>
        <Text style={styles.infoValue} numberOfLines={2}>{value}</Text>
    </View>
);

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  // Image
  image: { width: '100%', height: 250, resizeMode: 'cover' },
  noImage: { width: '100%', height: 200, backgroundColor: '#f0f0f0', justifyContent:'center', alignItems:'center' },
  
  content: { padding: 20 },
  
  // Title & Badge
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: 'bold', flex: 1, marginRight: 10, color: '#333' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  statusText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },

  // Assign Box
  assignBox: { backgroundColor: '#eef2ff', padding: 15, borderRadius: 12, marginBottom: 20, borderWidth: 1, borderColor: '#c7d2fe' },
  assignLabel: { fontSize: 13, color: '#6366f1', fontWeight: 'bold', marginBottom: 8 },
  assignRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  assignName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  assignSub: { fontSize: 12, color: '#666' },

  // Description
  sectionHeader: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: '#333' },
  descText: { fontSize: 16, lineHeight: 24, color: '#555', marginBottom: 15 },
  divider: { height: 1, backgroundColor: '#eee', marginVertical: 15 },

  // Info Grid
  infoGrid: { gap: 12 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start' },
  infoLabel: { fontSize: 14, color: '#666' },
  infoValue: { fontSize: 14, color: '#333', flex: 1, fontWeight: '500' },

  // Delete
  deleteBtn: { marginTop: 40, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 15, borderRadius: 10, borderWidth: 1, borderColor: '#ffcdd2', backgroundColor: '#fff5f5' },
  deleteText: { color: '#d32f2f', fontWeight: 'bold', marginLeft: 8 },

  // FAB
  fab: {
    position: 'absolute', bottom: 30, alignSelf: 'center',
    backgroundColor: '#007AFF', flexDirection: 'row', alignItems: 'center',
    paddingVertical: 12, paddingHorizontal: 24, borderRadius: 30,
    elevation: 6, shadowColor: '#000', shadowOffset: {width:0, height:3}, shadowOpacity: 0.3
  },
  fabText: { color: '#fff', fontWeight: 'bold', fontSize: 16, marginLeft: 8 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 16, padding: 20, maxHeight: '85%' },
  modalHeader: { fontSize: 20, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  sectionLabel: { fontSize: 16, fontWeight: 'bold', marginTop: 15, marginBottom: 10, color: '#444' },
  
  statusGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statusOption: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#e0e0e0', marginBottom: 4 },
  statusTextOption: { fontSize: 13, color: '#666' },

  techList: { gap: 8 },
  techItem: { padding: 12, borderRadius: 8, backgroundColor: '#f9f9f9', borderWidth: 1, borderColor: '#eee' },
  techItemSelected: { backgroundColor: '#007AFF', borderColor: '#007AFF' },
  
  modalActions: { flexDirection: 'row', marginTop: 20, gap: 10 },
  modalBtn: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  cancelBtn: { backgroundColor: '#f5f5f5' },
  saveBtn: { backgroundColor: '#007AFF' },
  btnTextCancel: { color: '#333', fontWeight: 'bold' },
  btnTextSave: { color: '#fff', fontWeight: 'bold' },
});