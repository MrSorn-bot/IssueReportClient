import React, { useState } from 'react';
import { 
    View, Text, StyleSheet, ScrollView, TouchableOpacity, 
    Image, ActivityIndicator, Alert, Linking, Platform, Dimensions 
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons, FontAwesome5, MaterialIcons } from '@expo/vector-icons';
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

const { width } = Dimensions.get('window');

export default function TechnicianIssueDetailScreen() {
    const route = useRoute<any>();
    const navigation = useNavigation<any>();
    const { id } = route.params;

    // --- API HOOKS ---
    const { data: issueData, isLoading: loadIssue, refetch: refetchIssue } = useGetIssueByIdQuery(id);
    const { data: historyData } = useGetHistoryByIssueIdQuery(id);
    const [updateStatus, { isLoading: isUpdating }] = useUpdateIssueStatusMutation();

    const issue = issueData?.result;
    const history = historyData?.result || [];

    // --- HELPERS ---
    const getFullImageUrl = (path: string | null) => {
        if (!path) return undefined;
        if (path.startsWith('http')) return path; 
        const rootUrl = baseUrlAPI.replace(/\/api\/?$/, ''); 
        let cleanPath = path.replace(/\\/g, '/');
        if (!cleanPath.startsWith('/')) cleanPath = `/${cleanPath}`;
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

    // ✅ ฟังก์ชันเปลี่ยนสถานะ (Generic)
    const changeStatus = (newStatus: string, confirmMessage: string) => {
        Alert.alert(
            "ยืนยันการเปลี่ยนสถานะ",
            confirmMessage,
            [
                { text: "ยกเลิก", style: "cancel" },
                { 
                    text: "ยืนยัน", 
                    onPress: async () => {
                        try {
                            const payload = { id: issue.id, status: newStatus };
                            await updateStatus(payload).unwrap();
                            // Alert.alert("สำเร็จ", "อัปเดตสถานะเรียบร้อย");
                            refetchIssue();
                        } catch (error) {
                            console.error(error);
                            Alert.alert("ผิดพลาด", "ไม่สามารถอัปเดตสถานะได้");
                        }
                    } 
                }
            ]
        );
    };

    // --- RENDER ACTION BUTTONS ---
    const renderActionButtons = () => {
        const status = issue.status;
        const isClosed = status === 'Completed' || status === 'Cancelled';

        // 1. ปุ่ม History (แสดงตลอด)
        const historyBtn = (
            <TouchableOpacity style={styles.actionBtnPrimary} onPress={goToUpdateList}>
                <View style={[styles.iconCircle, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                    <MaterialIcons name="history-edu" size={28} color="#fff" />
                </View>
                <Text style={styles.actionBtnText}>ประวัติการซ่อม</Text>
                <Text style={styles.actionBtnSub}>({history.length} รายการ)</Text>
            </TouchableOpacity>
        );

        // 2. ปุ่ม Next Step (Flow ต่อเนื่อง)
        let nextStepBtn = null;

        if (status === 'Assigned') {
            nextStepBtn = (
                <TouchableOpacity 
                    style={[styles.actionBtnSecondary, { borderColor: COLORS.primary }]} 
                    onPress={() => changeStatus('InProgress', 'คุณต้องการ "เริ่มงานซ่อม" ใช่หรือไม่?')}
                    disabled={isUpdating}
                >
                    <View style={[styles.iconCircle, { backgroundColor: '#E3F2FD' }]}>
                        <Ionicons name="play" size={28} color={COLORS.primary} />
                    </View>
                    <Text style={[styles.actionBtnText, {color: COLORS.primary}]}>เริ่มงานซ่อม</Text>
                    <Text style={styles.actionBtnSub}>เปลี่ยนเป็น In Progress</Text>
                </TouchableOpacity>
            );
        } else if (status === 'InProgress') {
            nextStepBtn = (
                <TouchableOpacity 
                    style={[styles.actionBtnSecondary, { borderColor: '#4CAF50' }]} 
                    onPress={() => changeStatus('Completed', 'คุณต้องการ "ปิดงานซ่อม" ใช่หรือไม่? \n(เมื่อปิดแล้วจะแก้ไขไม่ได้)')}
                    disabled={isUpdating}
                >
                    <View style={[styles.iconCircle, { backgroundColor: '#E8F5E9' }]}>
                        <Ionicons name="checkmark-done" size={28} color="#4CAF50" />
                    </View>
                    <Text style={[styles.actionBtnText, {color: '#4CAF50'}]}>ปิดงานซ่อม</Text>
                    <Text style={styles.actionBtnSub}>เปลี่ยนเป็น Completed</Text>
                </TouchableOpacity>
            );
        } else if (isClosed) {
             // งานจบแล้ว
             nextStepBtn = (
                <View style={[styles.actionBtnSecondary, { backgroundColor: '#f9f9f9', borderColor: '#eee' }]}>
                    <View style={[styles.iconCircle, { backgroundColor: '#eee' }]}>
                        <Ionicons name="lock-closed" size={28} color="#999" />
                    </View>
                    <Text style={[styles.actionBtnText, {color: '#999'}]}>งานปิดแล้ว</Text>
                    <Text style={styles.actionBtnSub}>{status}</Text>
                </View>
            );
        }

        return (
            <View>
                {/* Row 1: History + Next Step */}
                <View style={styles.actionGrid}>
                    {historyBtn}
                    {nextStepBtn}
                </View>

                {/* Row 2: Cancel Button (แยกออกมา ถ้างานยังไม่จบ) */}
                {!isClosed && (
                    <TouchableOpacity 
                        style={styles.cancelButton}
                        onPress={() => changeStatus('Cancelled', 'คุณต้องการ "ยกเลิกงาน" นี้ใช่หรือไม่?')}
                        disabled={isUpdating}
                    >
                        <Text style={styles.cancelButtonText}>ยกเลิกงาน (Cancel)</Text>
                    </TouchableOpacity>
                )}
            </View>
        );
    };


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
            
            {/* --- 1. Header Image --- */}
            <View style={styles.imageHeader}>
                 {issue.imagePath ? (
                    <Image 
                        source={{ uri: getFullImageUrl(issue.imagePath) }} 
                        style={styles.headerImage} 
                        resizeMode="cover"
                    />
                ) : (
                    <View style={styles.placeholderImage}>
                        <Ionicons name="image-outline" size={60} color="rgba(255,255,255,0.8)" />
                        <Text style={{color:'rgba(255,255,255,0.8)', marginTop:10}}>ไม่มีรูปภาพ</Text>
                    </View>
                )}
                
                <SafeAreaView style={styles.headerOverlay}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonCircle}>
                        <Ionicons name="arrow-back" size={24} color="#333" />
                    </TouchableOpacity>
                </SafeAreaView>
            </View>

            <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
                
                {/* --- 2. Main Content --- */}
                <View style={styles.contentContainer}>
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

                    <View style={{ marginTop: 20 }}>
                        <Text style={styles.sectionTitle}>รายละเอียดปัญหา</Text>
                        <Text style={styles.descText}>{issue.description || '-'}</Text>
                    </View>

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

                {/* --- 3. Technician Actions (Flow) --- */}
                <View style={styles.actionSection}>
                    <Text style={styles.sectionTitleBig}>การจัดการงาน</Text>
                    {renderActionButtons()}
                </View>

            </ScrollView>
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
    
    // Buttons
    actionBtnPrimary: { 
        flex: 1, backgroundColor: COLORS.primary || '#4A90E2', borderRadius: 16, padding: 15, 
        alignItems: 'center', shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, elevation: 3 
    },
    actionBtnSecondary: { 
        flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 15, 
        alignItems: 'center', shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, elevation: 2,
        borderWidth: 2, borderColor: '#eee'
    },
    iconCircle: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
    actionBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    actionBtnSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 2 },

    // Cancel Button
    cancelButton: {
        marginTop: 15, backgroundColor: '#FFEBEE', padding: 15, borderRadius: 12,
        alignItems: 'center', borderWidth: 1, borderColor: '#FFCDD2'
    },
    cancelButtonText: { color: '#D32F2F', fontWeight: 'bold', fontSize: 16 }
});