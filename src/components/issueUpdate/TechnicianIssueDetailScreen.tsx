import React, { useState } from 'react';
import { 
    View, Text, StyleSheet, ScrollView, TouchableOpacity, 
    Image, ActivityIndicator, Alert, Modal, Linking, Platform, Dimensions 
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons, FontAwesome5, MaterialIcons } from '@expo/vector-icons';
import { Dropdown } from 'react-native-element-dropdown';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

// Config & Styles
import { COLORS } from '../../common'; 
import { baseUrlAPI } from '../../common/SD'; 

// API Hooks
import { 
    useGetIssueByIdQuery, 
    useUpdateIssueStatusMutation 
} from '../../redux/apis/issueApi';
import { useGetHistoryByIssueIdQuery } from '../../redux/apis/issueUpdateApi';

// Status ที่ช่างสามารถเลือกได้
const TECH_STATUS_OPTIONS = ['InProgress', 'Completed', 'Cancelled'];
const { width } = Dimensions.get('window');

export default function TechnicianIssueDetailScreen() {
    const route = useRoute<any>();
    const navigation = useNavigation<any>();
    const { id } = route.params;

    // --- API HOOKS ---
    const { data: issueData, isLoading: loadIssue, refetch: refetchIssue } = useGetIssueByIdQuery(id);
    const { data: historyData, isLoading: loadHistory } = useGetHistoryByIssueIdQuery(id);
    const [updateStatus, { isLoading: isUpdating }] = useUpdateIssueStatusMutation();

    const issue = issueData?.result;
    const history = historyData?.result || [];

    // --- STATE ---
    const [modalVisible, setModalVisible] = useState(false);
    const [tempStatus, setTempStatus] = useState('');
    const [isFocus, setIsFocus] = useState(false);

    // --- HELPERS ---
    // ✅ [FIXED] แก้ไขฟังก์ชันแปลง URL รูปภาพ
    const getFullImageUrl = (path: string | null) => {
        if (!path) return undefined;
        if (path.startsWith('http')) return path; 
        
        // 1. ตัด '/api' ออก เพื่อให้ได้ Root URL (เช่น http://10.0.2.2:5001)
        const rootUrl = baseUrlAPI.replace(/\/api\/?$/, ''); 
        
        // 2. แปลง Backslash (\) เป็น Forward Slash (/) เผื่อ backend ส่ง path แบบ Windows มา
        let cleanPath = path.replace(/\\/g, '/');

        // 3. เติม / ข้างหน้าถ้าไม่มี
        if (!cleanPath.startsWith('/')) {
            cleanPath = `/${cleanPath}`;
        }

        return `${rootUrl}${cleanPath}`; 
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Pending': return '#FF9800';   
            case 'Assigned': return '#2196F3';  
            case 'InProgress': return '#9C27B0'; 
            case 'Completed': return '#4CAF50'; 
            case 'Cancelled': return '#F44336'; 
            default: return '#757575';          
        }
    };

    // --- MAP HELPER ---
    const openExternalMap = () => {
        if (!issue?.latitude || !issue?.longitude) return;
    
        const lat = issue.latitude;
        const lng = issue.longitude;
        const label = issue.title;
    
        const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
        const latLng = `${lat},${lng}`;
        const url = Platform.select({
          ios: `${scheme}${label}@${latLng}`,
          android: `${scheme}${latLng}(${label})`
        });
    
        if (url) Linking.openURL(url);
    };

    // --- HANDLERS ---
    const goToUpdateList = () => {
        navigation.navigate('IssueUpdateListScreen', { 
            issueId: issue.id, 
            currentStatus: issue.status 
        });
    };

    const handleOpenStatusModal = () => {
        if (issue) {
            setTempStatus(issue.status);
            setModalVisible(true);
        }
    };

    const handleSaveStatus = async () => {
        try {
            const payload = { id: issue.id, status: tempStatus };
            await updateStatus(payload).unwrap();
            Alert.alert("สำเร็จ", "อัปเดตสถานะงานเรียบร้อย");
            setModalVisible(false);
            refetchIssue();
        } catch (error) {
            console.error(error);
            Alert.alert("ผิดพลาด", "ไม่สามารถอัปเดตสถานะได้");
        }
    };

    const statusDropdownData = TECH_STATUS_OPTIONS.map(s => ({ label: s, value: s }));

    // --- LOADING STATE ---
    if (loadIssue) return (
        <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
    );

    if (!issue) return (
        <View style={styles.loadingContainer}>
            <Text>ไม่พบข้อมูลงาน</Text>
            <TouchableOpacity onPress={() => navigation.goBack()} style={{marginTop:20, padding:10, backgroundColor:'#ddd'}}>
                <Text>ย้อนกลับ</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={styles.container}>
            
            {/* --- 1. Header Image Section --- */}
            <View style={styles.imageHeader}>
                 {issue.imagePath ? (
                    <Image 
                        source={{ uri: getFullImageUrl(issue.imagePath) }} 
                        style={styles.headerImage} 
                        resizeMode="cover"
                        // เพิ่ม defaultSource หรือ onError เพื่อเช็คกรณีรูปโหลดไม่ได้จริงๆ
                    />
                ) : (
                    <View style={styles.placeholderImage}>
                        <Ionicons name="image-outline" size={60} color="rgba(255,255,255,0.8)" />
                        <Text style={{color:'rgba(255,255,255,0.8)', marginTop:10}}>ไม่มีรูปภาพ</Text>
                    </View>
                )}
                
                {/* Overlay Back Button */}
                <SafeAreaView style={styles.headerOverlay}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonCircle}>
                        <Ionicons name="arrow-back" size={24} color="#333" />
                    </TouchableOpacity>
                </SafeAreaView>
            </View>

            <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
                
                {/* --- 2. Main Content Card (Overlap Image) --- */}
                <View style={styles.contentContainer}>
                    
                    {/* Header Info */}
                    <View style={styles.headerRow}>
                        <View style={{flex: 1, paddingRight: 10}}>
                            <Text style={styles.title}>{issue.title}</Text>
                            <Text style={styles.dateText}>
                                แจ้งเมื่อ: {new Date(issue.createdAt).toLocaleString('th-TH')}
                            </Text>
                        </View>
                        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(issue.status) }]}>
                            <Text style={styles.statusText}>{issue.status}</Text>
                        </View>
                    </View>

                    <View style={styles.divider}/>

                    {/* Info Grid */}
                    <View style={styles.infoRow}>
                        <View style={styles.infoItem}>
                            <Ionicons name="person-circle" size={22} color="#666" />
                            <View style={{marginLeft: 8}}>
                                <Text style={styles.infoLabel}>ผู้แจ้ง</Text>
                                <Text style={styles.infoValue}>{issue.userName || 'Unknown'}</Text>
                            </View>
                        </View>
                        <View style={styles.infoItem}>
                             <MaterialIcons name="category" size={22} color="#666" />
                             <View style={{marginLeft: 8}}>
                                <Text style={styles.infoLabel}>หมวดหมู่</Text>
                                <Text style={styles.infoValue}>{issue.categoryName}</Text>
                            </View>
                        </View>
                    </View>
                    
                    <View style={[styles.infoRow, { marginTop: 15 }]}>
                         <View style={styles.infoItem}>
                            <Ionicons name="location" size={22} color="#666" />
                             <View style={{marginLeft: 8}}>
                                <Text style={styles.infoLabel}>สถานที่</Text>
                                <Text style={styles.infoValue}>{issue.locationName}</Text>
                            </View>
                        </View>
                    </View>

                    {/* Description */}
                    <View style={{ marginTop: 20 }}>
                        <Text style={styles.sectionTitle}>รายละเอียดปัญหา</Text>
                        <Text style={styles.descText}>{issue.description || '-'}</Text>
                    </View>

                    {/* --- 3. Map Section --- */}
                    {(issue.latitude && issue.longitude) && (
                        <View style={styles.mapSection}>
                            <View style={{flexDirection:'row', alignItems:'center', marginBottom:10}}>
                                <Ionicons name="map" size={20} color={COLORS.primary} />
                                <Text style={[styles.sectionTitle, {marginBottom:0, marginLeft: 5}]}>จุดเกิดเหตุ</Text>
                            </View>

                            <View style={styles.mapWrapper}>
                                <MapView
                                    provider={PROVIDER_GOOGLE}
                                    style={styles.map}
                                    initialRegion={{
                                        latitude: issue.latitude,
                                        longitude: issue.longitude,
                                        latitudeDelta: 0.005,
                                        longitudeDelta: 0.005,
                                    }}
                                    scrollEnabled={false}
                                    zoomEnabled={false}
                                >
                                    <Marker 
                                        coordinate={{ latitude: issue.latitude, longitude: issue.longitude }}
                                        title={issue.title}
                                    />
                                </MapView>
                            </View>
                            
                            <TouchableOpacity style={styles.navigateBtn} onPress={openExternalMap}>
                                <FontAwesome5 name="location-arrow" size={16} color="#fff" />
                                <Text style={styles.navigateBtnText}>เปิดแผนที่นำทาง</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                {/* --- 4. Technician Actions (Grid) --- */}
                <View style={styles.actionSection}>
                    <Text style={styles.sectionTitleBig}>การจัดการงาน</Text>
                    <View style={styles.actionGrid}>
                        <TouchableOpacity style={styles.actionBtnPrimary} onPress={goToUpdateList}>
                            <View style={styles.iconCircle}>
                                <MaterialIcons name="history-edu" size={28} color="#fff" />
                            </View>
                            <Text style={styles.actionBtnText}>บันทึกประวัติการซ่อม</Text>
                            <Text style={styles.actionBtnSub}>({history.length} รายการ)</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.actionBtnSecondary} onPress={handleOpenStatusModal}>
                            <View style={[styles.iconCircle, { backgroundColor: '#E3F2FD' }]}>
                                <MaterialIcons name="published-with-changes" size={28} color={COLORS.primary} />
                            </View>
                            <Text style={[styles.actionBtnText, {color: '#333'}]}>เปลี่ยนสถานะ</Text>
                            <Text style={styles.actionBtnSub}>{issue.status}</Text>
                        </TouchableOpacity>
                    </View>
                </View>

            </ScrollView>

            {/* --- MODAL CHANGE STATUS --- */}
            <Modal visible={modalVisible} animationType="fade" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalHeader}>อัปเดตสถานะงาน</Text>
                        <Text style={styles.inputLabel}>สถานะปัจจุบัน: <Text style={{fontWeight:'bold'}}>{issue.status}</Text></Text>
                        
                        <Dropdown
                            style={[styles.dropdown, isFocus && { borderColor: COLORS.primary }]}
                            placeholderStyle={{color:'#999'}}
                            selectedTextStyle={{color:'#333'}}
                            data={statusDropdownData}
                            labelField="label"
                            valueField="value"
                            placeholder="เลือกสถานะใหม่"
                            value={tempStatus}
                            onChange={item => setTempStatus(item.value)}
                            onFocus={() => setIsFocus(true)}
                            onBlur={() => setIsFocus(false)}
                        />

                        <View style={styles.modalActions}>
                            <TouchableOpacity style={[styles.modalBtn, styles.cancelBtn]} onPress={() => setModalVisible(false)}>
                                <Text style={styles.btnTextCancel}>ยกเลิก</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.modalBtn, styles.saveBtn]} onPress={handleSaveStatus} disabled={isUpdating}>
                                {isUpdating ? <ActivityIndicator color="#fff"/> : <Text style={styles.btnTextSave}>ยืนยัน</Text>}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F7FA' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

    // Header Image
    imageHeader: { height: 260, width: '100%', position: 'relative' },
    headerImage: { width: '100%', height: '100%' },
    placeholderImage: { width: '100%', height: '100%', backgroundColor: COLORS.primary || '#4A90E2', justifyContent: 'center', alignItems: 'center' },
    headerOverlay: { position: 'absolute', top: 10, left: 15 },
    backButtonCircle: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center',
        shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, elevation: 5
    },

    // Content
    contentContainer: {
        backgroundColor: '#fff', marginTop: -30, borderTopLeftRadius: 30, borderTopRightRadius: 30,
        padding: 25, shadowColor: "#000", shadowOffset: { width: 0, height: -3 }, shadowOpacity: 0.1, elevation: 5
    },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    title: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 5 },
    dateText: { fontSize: 12, color: '#888' },
    statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, alignSelf: 'flex-start' },
    statusText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
    divider: { height: 1, backgroundColor: '#eee', marginVertical: 20 },

    // Info
    infoRow: { flexDirection: 'row', justifyContent: 'space-between' },
    infoItem: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    infoLabel: { fontSize: 12, color: '#999' },
    infoValue: { fontSize: 14, color: '#333', fontWeight: '500' },

    sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#444', marginBottom: 10 },
    descText: { fontSize: 15, color: '#666', lineHeight: 24 },

    // Map
    mapSection: { marginTop: 25, paddingTop: 20, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
    mapWrapper: { height: 180, borderRadius: 15, overflow: 'hidden', borderWidth: 1, borderColor: '#eee', marginBottom: 15 },
    map: { width: '100%', height: '100%' },
    navigateBtn: { 
        backgroundColor: '#4285F4', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', 
        padding: 12, borderRadius: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, elevation: 3 
    },
    navigateBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14, marginLeft: 8 },

    // Action Grid
    actionSection: { padding: 20 },
    sectionTitleBig: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 15, marginLeft: 5 },
    actionGrid: { flexDirection: 'row', gap: 15 },
    actionBtnPrimary: { 
        flex: 1, backgroundColor: COLORS.primary || '#4A90E2', borderRadius: 16, padding: 15, 
        alignItems: 'center', shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, elevation: 3 
    },
    actionBtnSecondary: { 
        flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 15, 
        alignItems: 'center', shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, elevation: 2 
    },
    iconCircle: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
    actionBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    actionBtnSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 2 },

    // Modal
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
    modalContent: { backgroundColor: '#fff', borderRadius: 16, padding: 25, elevation: 10 },
    modalHeader: { fontSize: 18, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
    inputLabel: { fontSize: 14, color: '#666', marginBottom: 10 },
    dropdown: { height: 50, borderColor: '#ccc', borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, marginBottom: 20 },
    modalActions: { flexDirection: 'row', gap: 15 },
    modalBtn: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center' },
    cancelBtn: { backgroundColor: '#f0f0f0' },
    saveBtn: { backgroundColor: COLORS.primary || '#007AFF' },
    btnTextCancel: { color: '#333', fontWeight: 'bold' },
    btnTextSave: { color: '#fff', fontWeight: 'bold' },
});