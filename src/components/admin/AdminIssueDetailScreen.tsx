import React, { useState, useMemo } from 'react';
import { 
  View, Text, Image, ScrollView, StyleSheet, 
  TouchableOpacity, ActivityIndicator, Alert, Modal, SafeAreaView 
} from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Dropdown } from 'react-native-element-dropdown';

// ✅ API & Config
import { 
  useGetIssueByIdQuery, 
  useUpdateIssueStatusMutation, 
} from '../../redux/apis/issueApi';
import { useGetTechniciansQuery } from '../../redux/apis/technicianApi';
import { useGetHistoryByIssueIdQuery } from '../../redux/apis/issueUpdateApi'; 
import { useGetRatingsByIssueIdQuery } from '../../redux/apis/ratingApi'; // ✅ ดึง API Rating
import { baseUrlAPI } from '../../common/SD';
import StarRating from '../../components/rating/StarRating'; // ✅ นำเข้า StarRating

// Constants
const STATUS_OPTIONS = ['Pending', 'Assigned', 'InProgress', 'Completed', 'Cancelled', 'Rejected'];

export default function AdminIssueDetailScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { id } = route.params || {}; 

  // --- API Hooks ---
  const { data, isLoading, refetch } = useGetIssueByIdQuery(id);
  const { data: techsData } = useGetTechniciansQuery(undefined);
  const { data: historyData } = useGetHistoryByIssueIdQuery(id); 
  const { data: ratingData } = useGetRatingsByIssueIdQuery(id); // ✅ ดึงข้อมูลการประเมิน

  const [updateStatus, { isLoading: isUpdating }] = useUpdateIssueStatusMutation();

  // --- State ---
  const [modalVisible, setModalVisible] = useState(false);
  const [tempStatus, setTempStatus] = useState('');
  const [tempAssignee, setTempAssignee] = useState<string | null>(null);

  const issue = data?.result;
  const history = historyData?.result || []; 
  const existingRating = ratingData && ratingData.length > 0 ? ratingData[0] : null; // ✅ ผลการประเมิน
  const serverUrl = baseUrlAPI.replace('/api', '');

  // --- Dropdown Data ---
  const statusDropdownData = STATUS_OPTIONS.map(s => ({ label: s, value: s }));

  const techDropdownData = useMemo(() => {
    if (!techsData?.result || !issue) return [];
    const unassignedOption = [{ label: '-- ไม่ระบุช่าง (Unassigned) --', value: 'UNASSIGNED' }];
    
    let filtered = techsData.result.filter((t: any) => 
        t.departmentName?.trim().toLowerCase() === issue.categoryName?.trim().toLowerCase()
    );

    if (filtered.length === 0) filtered = techsData.result;

    const techs = filtered.map((t: any) => ({
        label: `${t.firstName} ${t.lastName} {${t.departmentName || 'ไม่ระบุแผนก'}}`,
        value: t.userId
    }));

    return [...unassignedOption, ...techs];
  }, [techsData, issue]);

  // --- Handlers ---
  const handleSaveUpdate = async () => {
    try {
      const payload = {
        id: issue.id,
        status: tempStatus,
        assignedToId: tempAssignee === 'UNASSIGNED' ? null : tempAssignee 
      };
      await updateStatus(payload).unwrap();
      Alert.alert("สำเร็จ", "อัปเดตสถานะและผู้รับผิดชอบเรียบร้อย");
      setModalVisible(false);
      refetch();
    } catch (error) {
      Alert.alert("ผิดพลาด", "ไม่สามารถอัปเดตข้อมูลได้");
    }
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

  if (isLoading) return <View style={styles.center}><ActivityIndicator size="large" color="#7E57C2"/></View>;
  if (!issue) return <View style={styles.center}><Text>ไม่พบข้อมูล</Text></View>;

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: '#F3E5F5'}}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        
        {/* ส่วนแสดงรูปภาพ */}
        {issue.imagePath ? (
            <Image 
                source={{ uri: issue.imagePath.startsWith('http') ? issue.imagePath : `${serverUrl}/${issue.imagePath}` }} 
                style={styles.image} 
            />
        ) : (
            <View style={styles.noImage}><Ionicons name="image-outline" size={60} color="#ccc" /></View>
        )}

        <View style={styles.content}>
            <View style={styles.titleRow}>
                <Text style={styles.title}>{issue.title}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(issue.status) }]}>
                    <Text style={styles.statusText}>{issue.status}</Text>
                </View>
            </View>

            <View style={styles.assignBox}>
                <Text style={styles.assignLabel}>ผู้รับผิดชอบงาน:</Text>
                <View style={styles.assignRow}>
                    <Ionicons name="person-circle" size={28} color="#7E57C2" />
                    <Text style={styles.assignName}>{issue.assignedToName || "ยังไม่ระบุช่าง"}</Text>
                </View>
            </View>

            <Text style={styles.sectionHeader}>รายละเอียดปัญหา</Text>
            <Text style={styles.descText}>{issue.description}</Text>

            {/* ปุ่มประวัติการดำเนินการ */}
            <TouchableOpacity 
                style={styles.historyButton} 
                onPress={() => navigation.navigate('IssueUpdateListScreen', { issueId: issue.id })}
            >
                <View style={{flexDirection:'row', alignItems:'center'}}>
                    <View style={styles.iconCircle}><MaterialIcons name="history" size={24} color="#fff" /></View>
                    <Text style={styles.historyBtnText}>ดูประวัติการดำเนินงาน ({history.length})</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#666" />
            </TouchableOpacity>

            <View style={styles.infoGrid}>
                <InfoItem icon="location" label="สถานที่" value={issue.locationName} />
                <InfoItem icon="folder" label="หมวดหมู่" value={issue.categoryName} />
            </View>

            {/* ✅ ส่วนการประเมิน (สำหรับ Admin ดูเท่านั้น) */}
            {issue.status === "Completed" && (
                <View style={styles.adminRatingSection}>
                    <View style={styles.divider} />
                    <Text style={styles.sectionHeader}>ผลการประเมินจากผู้ใช้งาน</Text>
                    
                    {existingRating ? (
                        <View style={styles.ratingCard}>
                            <View style={styles.ratingHeader}>
                                <StarRating rating={existingRating.ratingScore} disabled={true} size={24} />
                                <Text style={styles.ratingScoreText}>{existingRating.ratingScore} / 5</Text>
                            </View>
                            <View style={styles.commentBox}>
                                <Ionicons name="chatbubble-ellipses" size={20} color="#7E57C2" style={{marginRight: 8}} />
                                <Text style={styles.commentText}>
                                    {existingRating.comment || "ผู้ใช้งานไม่ได้ระบุความคิดเห็น"}
                                </Text>
                            </View>
                            <Text style={styles.ratingDate}>
                                ประเมินเมื่อ: {new Date(existingRating.ratedAt).toLocaleString('th-TH')}
                            </Text>
                        </View>
                    ) : (
                        <View style={styles.noRatingBox}>
                            <Ionicons name="information-circle-outline" size={24} color="#999" />
                            <Text style={styles.noRatingText}>ยังไม่มีการประเมินจากผู้ใช้งาน</Text>
                        </View>
                    )}
                </View>
            )}
        </View>
      </ScrollView>

      {/* ปุ่มจัดการงาน (FAB) */}
      <TouchableOpacity style={styles.fab} onPress={() => {
          setTempStatus(issue.status);
          setTempAssignee(issue.assignedToId || 'UNASSIGNED');
          setModalVisible(true);
      }}>
          <MaterialIcons name="settings" size={24} color="#fff" />
          <Text style={styles.fabText}>จัดการงาน</Text>
      </TouchableOpacity>

      {/* Modal แก้ไขสถานะ */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
                <Text style={styles.modalHeader}>จัดการงานซ่อม</Text>
                <Text style={styles.sectionLabel}>ปรับสถานะ:</Text>
                <Dropdown
                    style={styles.dropdown}
                    data={statusDropdownData}
                    labelField="label"
                    valueField="value"
                    value={tempStatus}
                    onChange={item => setTempStatus(item.value)}
                />
                <Text style={styles.sectionLabel}>มอบหมายช่าง:</Text>
                <Dropdown
                    style={styles.dropdown}
                    data={techDropdownData}
                    search 
                    labelField="label"
                    valueField="value"
                    placeholder="เลือกช่าง..."
                    value={tempAssignee}
                    onChange={item => setTempAssignee(item.value)}
                />
                <View style={styles.modalActions}>
                    <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}><Text>ยกเลิก</Text></TouchableOpacity>
                    <TouchableOpacity style={styles.saveBtn} onPress={handleSaveUpdate}>
                         {isUpdating ? <ActivityIndicator color="#fff"/> : <Text style={{color:'#fff', fontWeight:'bold'}}>บันทึก</Text>}
                    </TouchableOpacity>
                </View>
            </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const InfoItem = ({ icon, label, value }: any) => (
    <View style={styles.infoRow}>
        <Ionicons name={icon} size={18} color="#666" style={{marginRight:8}} />
        <Text style={{color:'#666', width: 80}}>{label}:</Text>
        <Text style={{color:'#333', flex: 1, fontWeight: '500'}}>{value}</Text>
    </View>
);

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  image: { width: '100%', height: 250 },
  noImage: { width: '100%', height: 200, backgroundColor: '#f0f0f0', justifyContent:'center', alignItems:'center' },
  content: { padding: 20 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  title: { fontSize: 20, fontWeight: 'bold', flex: 1, color: '#4A148C' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 15 },
  statusText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  assignBox: { backgroundColor: '#EDE7F6', padding: 15, borderRadius: 12, marginBottom: 20 },
  assignLabel: { fontSize: 12, color: '#7E57C2', fontWeight: 'bold', marginBottom: 5 },
  assignRow: { flexDirection: 'row', alignItems: 'center' },
  assignName: { fontSize: 16, fontWeight: 'bold', color: '#333', marginLeft: 10 },
  sectionHeader: { fontSize: 16, fontWeight: 'bold', marginBottom: 10, color: '#4A148C' },
  descText: { fontSize: 14, color: '#555', marginBottom: 20, lineHeight: 20 },
  infoGrid: { gap: 10 },
  infoRow: { flexDirection: 'row', alignItems: 'center' },
  historyButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff', padding: 12, borderRadius: 12, marginBottom: 20, elevation: 2 },
  iconCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#7E57C2', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  historyBtnText: { fontSize: 14, fontWeight: 'bold', color: '#333' },
  fab: { position: 'absolute', bottom: 30, alignSelf: 'center', backgroundColor: '#7E57C2', flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 25, borderRadius: 30, elevation: 5 },
  fabText: { color: '#fff', fontWeight: 'bold', marginLeft: 8 },
  adminRatingSection: { marginTop: 10 },
  divider: { height: 1, backgroundColor: '#D1C4E9', marginVertical: 20 },
  ratingCard: { backgroundColor: '#fff', borderRadius: 15, padding: 15, elevation: 2, borderWidth: 1, borderColor: '#E1BEE7' },
  ratingHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 15 },
  ratingScoreText: { fontSize: 18, fontWeight: 'bold', color: '#4A148C' },
  commentBox: { flexDirection: 'row', backgroundColor: '#F3E5F5', padding: 12, borderRadius: 10, alignItems: 'flex-start' },
  commentText: { flex: 1, fontSize: 14, color: '#333', fontStyle: 'italic' },
  ratingDate: { fontSize: 11, color: '#999', marginTop: 10, textAlign: 'right' },
  noRatingBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: 'rgba(0,0,0,0.03)', borderRadius: 10, borderStyle: 'dashed', borderWidth: 1, borderColor: '#ccc' },
  noRatingText: { marginLeft: 10, color: '#999', fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 15, padding: 20 },
  modalHeader: { fontSize: 18, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#4A148C' },
  sectionLabel: { fontSize: 13, fontWeight: 'bold', marginBottom: 8, color: '#666' },
  dropdown: { height: 45, borderColor: '#D1C4E9', borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, marginBottom: 15 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  cancelBtn: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center', backgroundColor: '#eee' },
  saveBtn: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center', backgroundColor: '#7E57C2' }
});