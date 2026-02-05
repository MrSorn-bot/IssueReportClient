import React, { useState, useMemo } from 'react';
import { 
  View, Text, Image, ScrollView, StyleSheet, 
  TouchableOpacity, ActivityIndicator, Alert, Modal, SafeAreaView 
} from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Dropdown } from 'react-native-element-dropdown';

// API & Config
import { 
  useGetIssueByIdQuery, 
  useUpdateIssueStatusMutation, 
  useDeleteIssueMutation, 
} from '../../redux/apis/issueApi';
import { useGetTechniciansQuery } from '../../redux/apis/technicianApi';
import { baseUrlAPI } from '../../common/SD';

// Constants
const STATUS_OPTIONS = ['Pending', 'Assigned', 'Cancelled', 'Rejected'];

export default function AdminIssueDetailScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  
  const { id } = route.params || {}; 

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

  // API Hooks
  const { data, isLoading } = useGetIssueByIdQuery(id);
  const { data: techsData } = useGetTechniciansQuery(undefined);
  const [updateStatus, { isLoading: isUpdating }] = useUpdateIssueStatusMutation();
  const [deleteIssue, { isLoading: isDeleting }] = useDeleteIssueMutation();
  // State
  const [modalVisible, setModalVisible] = useState(false);
  const [tempStatus, setTempStatus] = useState('');
  const [tempAssignee, setTempAssignee] = useState<string | null>(null);
  const [isFocus, setIsFocus] = useState(false);

  const issue = data?.result;
  const serverUrl = baseUrlAPI.replace('/api', '');

  // Dropdown Data
  const statusDropdownData = STATUS_OPTIONS.map(s => ({ label: s, value: s }));

  const techDropdownData = useMemo(() => {
    if (!techsData?.result) return [];
    
    const unassignedOption = [{ label: '-- ไม่ระบุช่าง (Unassigned) --', value: 'UNASSIGNED' }];
    
    const techs = techsData.result.map((t: any) => {
        const dept = t.departmentName ? `{${t.departmentName}}` : '{ไม่ระบุแผนก}';
        const expert = t.expertise || t.specialization || '';

        return {
            label: `${t.firstName} ${t.lastName} ${dept} ${expert}`,
            value: t.userId
        };
    });

    return [...unassignedOption, ...techs];
  }, [techsData]);

  // Handlers
  const handleOpenEdit = () => {
    if (issue) {
      setTempStatus(issue.status);
      setTempAssignee(issue.assignedToId || 'UNASSIGNED'); 
      setModalVisible(true);
    }
  };

  const handleSaveUpdate = async () => {
    try {
      const finalAssignee = tempAssignee === 'UNASSIGNED' ? null : tempAssignee;

      const payload = {
        id: issue.id,
        status: tempStatus,
        assignedToId: finalAssignee 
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
        
        {/* --- Image Section --- */}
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
            <View style={styles.titleRow}>
                <Text style={styles.title}>{issue.title}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(issue.status) }]}>
                    <Text style={styles.statusText}>{issue.status}</Text>
                </View>
            </View>

            {/* ✅ ส่วนที่แก้ไข: แสดงรายละเอียดช่าง */}
            <View style={styles.assignBox}>
                <Text style={styles.assignLabel}>ผู้รับผิดชอบงาน (Assignee):</Text>
                <View style={styles.assignRow}>
                    <Ionicons name="person-circle" size={28} color="#007AFF" />
                    <View>
                        <Text style={styles.assignName}>
                            {issue.assignedToName ? issue.assignedToName : "ยังไม่ระบุช่าง"}
                        </Text>
                        
                        {issue.assignedToName && (
                            <Text style={styles.assignSub}>
                                {issue.assignedToDepartment ? `{${issue.assignedToDepartment}}` : ''} 
                                {' '}
                                {issue.assignedToExpertise || 'Technician'}
                            </Text>
                        )}
                    </View>
                </View>
            </View>

            <Text style={styles.sectionHeader}>รายละเอียดปัญหา</Text>
            <Text style={styles.descText}>{issue.description}</Text>
            <View style={styles.divider} />

            <View style={styles.infoGrid}>
                <InfoItem icon="location" label="สถานที่" value={issue.locationName} />
                <InfoItem icon="folder" label="หมวดหมู่" value={issue.categoryName} />
                <InfoItem icon="calendar" label="วันที่แจ้ง" value={new Date(issue.createdAt).toLocaleDateString('th-TH')} />
                <InfoItem icon="person" label="ผู้แจ้ง" value={issue.userName || 'Unknown'} />
            </View>

            <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete} disabled={isDeleting}>
                 {isDeleting ? <ActivityIndicator color="#d32f2f"/> : (
                    <>
                        <Ionicons name="trash-outline" size={20} color="#d32f2f" />
                        <Text style={styles.deleteText}>ลบรายการนี้ (Delete)</Text>
                    </>
                 )}
            </TouchableOpacity>
        </View>
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={handleOpenEdit}>
          <MaterialIcons name="edit" size={24} color="#fff" />
          <Text style={styles.fabText}>จัดการงาน</Text>
      </TouchableOpacity>

      {/* --- MODAL EDIT --- */}
      <Modal visible={modalVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
                <Text style={styles.modalHeader}>แก้ไขงาน #{issue.id}</Text>
                
                <Text style={styles.sectionLabel}>สถานะ (Status):</Text>
                <Dropdown
                    style={[styles.dropdown, isFocus && { borderColor: '#2196f3' }]}
                    placeholderStyle={styles.placeholderStyle}
                    selectedTextStyle={styles.selectedTextStyle}
                    iconStyle={styles.iconStyle}
                    data={statusDropdownData}
                    maxHeight={300}
                    labelField="label"
                    valueField="value"
                    placeholder="เลือกสถานะ"
                    value={tempStatus}
                    onChange={item => setTempStatus(item.value)}
                    renderLeftIcon={() => (
                        <MaterialIcons style={styles.icon} color={isFocus ? '#2196f3' : 'black'} name="flag" size={20} />
                    )}
                />

                <Text style={styles.sectionLabel}>มอบหมายช่าง (Assign To):</Text>
                <Dropdown
                    style={[styles.dropdown, isFocus && { borderColor: '#2196f3' }]}
                    placeholderStyle={styles.placeholderStyle}
                    selectedTextStyle={styles.selectedTextStyle}
                    inputSearchStyle={styles.inputSearchStyle}
                    iconStyle={styles.iconStyle}
                    data={techDropdownData}
                    search 
                    maxHeight={300}
                    labelField="label"
                    valueField="value"
                    placeholder="เลือกช่าง (หรือค้นหา)"
                    searchPlaceholder="พิมพ์ชื่อช่าง..."
                    value={tempAssignee}
                    onFocus={() => setIsFocus(true)}
                    onBlur={() => setIsFocus(false)}
                    onChange={item => setTempAssignee(item.value)}
                    renderLeftIcon={() => (
                        <Ionicons style={styles.icon} color={isFocus ? '#2196f3' : 'black'} name="person" size={20} />
                    )}
                />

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

// Helper & Styles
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
  image: { width: '100%', height: 250, resizeMode: 'cover' },
  noImage: { width: '100%', height: 200, backgroundColor: '#f0f0f0', justifyContent:'center', alignItems:'center' },
  content: { padding: 20 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: 'bold', flex: 1, marginRight: 10, color: '#333' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  statusText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  assignBox: { backgroundColor: '#eef2ff', padding: 15, borderRadius: 12, marginBottom: 20, borderWidth: 1, borderColor: '#c7d2fe' },
  assignLabel: { fontSize: 13, color: '#6366f1', fontWeight: 'bold', marginBottom: 8 },
  assignRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  assignName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  assignSub: { fontSize: 12, color: '#666' },
  sectionHeader: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: '#333' },
  descText: { fontSize: 16, lineHeight: 24, color: '#555', marginBottom: 15 },
  divider: { height: 1, backgroundColor: '#eee', marginVertical: 15 },
  infoGrid: { gap: 12 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start' },
  infoLabel: { fontSize: 14, color: '#666' },
  infoValue: { fontSize: 14, color: '#333', flex: 1, fontWeight: '500' },
  deleteBtn: { marginTop: 40, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 15, borderRadius: 10, borderWidth: 1, borderColor: '#ffcdd2', backgroundColor: '#fff5f5' },
  deleteText: { color: '#d32f2f', fontWeight: 'bold', marginLeft: 8 },
  fab: { position: 'absolute', bottom: 30, alignSelf: 'center', backgroundColor: '#007AFF', flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 30, elevation: 6, shadowColor: '#000', shadowOffset: {width:0, height:3}, shadowOpacity: 0.3 },
  fabText: { color: '#fff', fontWeight: 'bold', fontSize: 16, marginLeft: 8 },
  
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 16, padding: 20, elevation: 10 },
  modalHeader: { fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  sectionLabel: { fontSize: 14, fontWeight: 'bold', marginTop: 10, marginBottom: 8, color: '#333' },
  
  dropdown: {
    height: 50,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    backgroundColor: 'white',
    marginBottom: 10,
  },
  icon: { marginRight: 5 },
  placeholderStyle: { fontSize: 16, color: '#999' },
  selectedTextStyle: { fontSize: 16, color: '#333' },
  iconStyle: { width: 20, height: 20 },
  inputSearchStyle: { height: 40, fontSize: 16 },

  modalActions: { flexDirection: 'row', marginTop: 25, gap: 15 },
  modalBtn: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  cancelBtn: { backgroundColor: '#f0f0f0', borderWidth: 1, borderColor: '#ddd' },
  saveBtn: { backgroundColor: '#007AFF' },
  btnTextCancel: { color: '#333', fontWeight: 'bold' },
  btnTextSave: { color: '#fff', fontWeight: 'bold' },
});