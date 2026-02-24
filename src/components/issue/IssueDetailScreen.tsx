import React, { useState } from 'react';
import { 
    View, Text, Image, ScrollView, StyleSheet, 
    TouchableOpacity, ActivityIndicator, SafeAreaView, TextInput, Alert, Platform, Linking 
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

// ✅ Components & API Hooks
import StarRating from '../../components/rating/StarRating';
import { 
    useCreateRatingMutation, 
    useGetRatingsByIssueIdQuery,
    useEditRatingMutation,
    useDeleteRatingMutation 
} from '../../redux/apis/ratingApi';
import { useGetIssueByIdQuery } from '../../redux/apis/issueApi';
import { useGetHistoryByIssueIdQuery } from '../../redux/apis/issueUpdateApi';

// ✅ Config & Styles
import { COLORS } from '../../common'; 
import { baseUrlAPI } from '../../common/SD'; 

export default function IssueDetailScreen() {
    const route = useRoute<any>();
    const navigation = useNavigation<any>();
    const { id } = route.params;

    // --- Local State สำหรับ Rating CRUD ---
    const [ratingScore, setRatingScore] = useState(5);
    const [comment, setComment] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    // --- API HOOKS ---
    const { data: issueData, isLoading: loadIssue } = useGetIssueByIdQuery(id);
    const { data: historyData } = useGetHistoryByIssueIdQuery(id);
    const { data: ratingData, refetch: refetchRating } = useGetRatingsByIssueIdQuery(id); 
    
    const [createRating, { isLoading: isCreating }] = useCreateRatingMutation();
    const [editRating, { isLoading: isUpdating }] = useEditRatingMutation();
    const [deleteRating, { isLoading: isDeleting }] = useDeleteRatingMutation();

    const issue = issueData?.result;
    const history = historyData?.result || [];
    const existingRating = ratingData && ratingData.length > 0 ? ratingData[0] : null;

    // --- HELPERS ---
    const getFullImageUrl = (path: string | null) => {
        if (!path) return undefined;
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

    // --- RATING HANDLERS (CRUD) ---
    const handleRatingSubmit = async () => {
        try {
            await createRating({ issueId: id, ratingScore, comment }).unwrap();
            Alert.alert("สำเร็จ", "ขอบคุณสำหรับการประเมินครับ");
            resetForm();
        } catch (error: any) {
            handleError(error, "ไม่สามารถบันทึกการประเมินได้");
        }
    };

    const handleRatingUpdate = async () => {
        if (!existingRating?.id) return;
        try {
            await editRating({ id: existingRating.id, ratingScore, comment }).unwrap();
            Alert.alert("สำเร็จ", "แก้ไขข้อมูลเรียบร้อยแล้ว");
            setIsEditing(false);
            refetchRating();
        } catch (error: any) {
            handleError(error, "ไม่สามารถแก้ไขข้อมูลได้");
        }
    };

    const handleRatingDelete = () => {
        if (!existingRating?.id) return;
        Alert.alert("ยืนยันการลบ", "คุณต้องการลบข้อมูลการประเมินนี้ใช่หรือไม่?", [
            { text: "ยกเลิก", style: "cancel" },
            { 
                text: "ลบ", 
                style: "destructive", 
                onPress: async () => {
                    try {
                        await deleteRating(existingRating.id).unwrap();
                        Alert.alert("สำเร็จ", "ลบข้อมูลเรียบร้อยแล้ว");
                        resetForm();
                    } catch (error: any) {
                        handleError(error, "ไม่สามารถลบข้อมูลได้");
                    }
                } 
            }
        ]);
    };

    const resetForm = () => {
        setComment('');
        setRatingScore(5);
        refetchRating();
    };

    const handleError = (error: any, defaultMsg: string) => {
        const msg = error?.data?.message || (error?.status === 401 ? "เซสชั่นหมดอายุ กรุณา Login ใหม่" : defaultMsg);
        Alert.alert("แจ้งเตือน", msg);
    };

    if (loadIssue) return <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#7E57C2" /></View>;

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
            <ScrollView contentContainerStyle={{ paddingBottom: 50 }}>
                
                {/* --- 1. Image Header --- */}
                <View style={styles.imageHeader}>
                     {issue?.imagePath ? (
                        <Image source={{ uri: getFullImageUrl(issue.imagePath) }} style={styles.headerImage} resizeMode="cover" />
                    ) : (
                        <View style={styles.placeholderImage}>
                            <Ionicons name="image-outline" size={60} color="rgba(255,255,255,0.8)" />
                            <Text style={{color:'rgba(255,255,255,0.8)', marginTop:10}}>ไม่มีรูปภาพ</Text>
                        </View>
                    )}
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonCircle}>
                        <Ionicons name="arrow-back" size={24} color="#333" />
                    </TouchableOpacity>
                </View>

                {/* --- 2. Content Container --- */}
                <View style={styles.contentContainer}>
                    
                    {/* Title & Status */}
                    <View style={styles.headerRow}>
                        <View style={{flex: 1, paddingRight: 10}}>
                            <Text style={styles.title}>{issue?.title}</Text>
                            <Text style={styles.dateText}>แจ้งเมื่อ: {issue?.createdAt ? new Date(issue.createdAt).toLocaleString('th-TH') : '-'}</Text>
                        </View>
                        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(issue?.status || '') }]}>
                            <Text style={styles.statusText}>{issue?.status}</Text>
                        </View>
                    </View>

                    <View style={styles.divider}/>

                    {/* Basic Info */}
                    <View style={styles.infoRow}>
                        <View style={styles.infoItem}>
                            <Ionicons name="person-circle" size={22} color="#7E57C2" />
                            <View style={{marginLeft: 8}}>
                                <Text style={styles.infoLabel}>ผู้แจ้ง</Text>
                                <Text style={styles.infoValue}>{issue?.userName || 'Unknown'}</Text>
                            </View>
                        </View>
                        <View style={styles.infoItem}>
                             <MaterialIcons name="category" size={22} color="#7E57C2" />
                             <View style={{marginLeft: 8}}>
                                <Text style={styles.infoLabel}>หมวดหมู่</Text>
                                <Text style={styles.infoValue}>{issue?.categoryName}</Text>
                            </View>
                        </View>
                    </View>

                    {/* Description */}
                    <View style={{ marginTop: 20 }}>
                        <Text style={styles.sectionTitle}>รายละเอียดปัญหา</Text>
                        <Text style={styles.descText}>{issue?.description || '-'}</Text>
                    </View>

                    <View style={styles.divider}/>

                    {/* ✅ 3. History Button */}
                    <TouchableOpacity style={styles.historyButton} onPress={() => navigation.navigate('IssueUpdateListScreen', { issueId: id })}>
                        <View style={{flexDirection:'row', alignItems:'center'}}>
                            <View style={styles.iconCircle}><MaterialIcons name="history" size={24} color="#fff" /></View>
                            <View style={{marginLeft: 10}}>
                                <Text style={styles.historyBtnText}>ติดตามสถานะ / ประวัติการซ่อม</Text>
                                <Text style={styles.historyBtnSub}>มีความเคลื่อนไหว {history.length} รายการ</Text>
                            </View>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#666" />
                    </TouchableOpacity>

                    {/* ✅ 4. Map Section */}
                    {issue?.latitude && issue?.longitude && (
                        <View style={styles.mapSection}>
                            <View style={{flexDirection:'row', alignItems:'center', marginBottom:10}}>
                                <Ionicons name="map" size={20} color="#7E57C2" />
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
                                >
                                    <Marker coordinate={{ latitude: issue.latitude, longitude: issue.longitude }} title={issue.title} />
                                </MapView>
                            </View>
                            <TouchableOpacity style={styles.navigateBtn} onPress={openExternalMap}>
                                <FontAwesome5 name="location-arrow" size={14} color="#fff" />
                                <Text style={styles.navigateBtnText}>เปิดแผนที่นำทาง</Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* ✅ 5. Rating Section (Bottom CRUD) */}
                    {issue?.status === "Completed" && (
                        <View style={styles.ratingSection}>
                            <View style={styles.divider}/>
                            <Text style={[styles.sectionTitle, {color: '#4A148C'}]}>การประเมินความพึงพอใจ</Text>
                            
                            {existingRating && !isEditing ? (
                                <View style={styles.ratedBox}>
                                    <StarRating rating={existingRating?.ratingScore ?? 0} disabled={true} size={25} />
                                    <Text style={styles.ratedComment}>"{existingRating?.comment || 'ไม่มีความเห็น'}"</Text>
                                    <Text style={styles.ratedDate}>ประเมินเมื่อ {existingRating?.ratedAt ? new Date(existingRating.ratedAt).toLocaleDateString('th-TH') : '-'}</Text>
                                    
                                    <View style={styles.actionRow}>
                                        <TouchableOpacity style={styles.editBtn} onPress={() => {
                                            setRatingScore(existingRating.ratingScore);
                                            setComment(existingRating.comment);
                                            setIsEditing(true);
                                        }}>
                                            <MaterialIcons name="edit" size={18} color="#7E57C2" />
                                            <Text style={styles.editText}>แก้ไข</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity style={styles.deleteBtn} onPress={handleRatingDelete} disabled={isDeleting}>
                                            {isDeleting ? <ActivityIndicator size="small" color="#EF5350" /> : (
                                                <><MaterialIcons name="delete" size={18} color="#EF5350" /><Text style={styles.deleteText}>ลบ</Text></>
                                            )}
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            ) : (
                                <View style={styles.ratingForm}>
                                    <StarRating rating={ratingScore} onRatingChange={setRatingScore} size={35} />
                                    <TextInput 
                                        style={styles.ratingInput}
                                        placeholder="ช่างทำงานเป็นอย่างไรบ้าง..."
                                        multiline
                                        value={comment}
                                        onChangeText={setComment}
                                    />
                                    <View style={styles.buttonGroup}>
                                        {isEditing && (
                                            <TouchableOpacity style={styles.cancelBtn} onPress={() => setIsEditing(false)}>
                                                <Text style={styles.cancelText}>ยกเลิก</Text>
                                            </TouchableOpacity>
                                        )}
                                        <TouchableOpacity 
                                            style={[styles.submitRatingBtn, { flex: isEditing ? 2 : 1 }]}
                                            onPress={isEditing ? handleRatingUpdate : handleRatingSubmit}
                                            disabled={isCreating || isUpdating}
                                        >
                                            {(isCreating || isUpdating) ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>{isEditing ? "บันทึกแก้ไข" : "ส่งผลประเมิน"}</Text>}
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            )}
                        </View>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    imageHeader: { height: 260, width: '100%' },
    headerImage: { width: '100%', height: '100%' },
    placeholderImage: { width: '100%', height: '100%', backgroundColor: '#7E57C2', justifyContent: 'center', alignItems: 'center' },
    backButtonCircle: { position: 'absolute', top: 45, left: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', elevation: 5 },
    contentContainer: { backgroundColor: '#fff', marginTop: -30, borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, elevation: 5, minHeight: 600 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between' },
    title: { fontSize: 22, fontWeight: 'bold', color: '#333' },
    dateText: { fontSize: 12, color: '#888' },
    statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
    statusText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
    divider: { height: 1, backgroundColor: '#F3E5F5', marginVertical: 20 },
    infoRow: { flexDirection: 'row', justifyContent: 'space-between' },
    infoItem: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    infoLabel: { fontSize: 11, color: '#999' },
    infoValue: { fontSize: 14, color: '#333', fontWeight: '500' },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#4A148C', marginBottom: 10 },
    descText: { fontSize: 15, color: '#555', lineHeight: 24 },
    
    // Map Styles
    mapSection: { marginTop: 10 },
    mapWrapper: { height: 180, borderRadius: 15, overflow: 'hidden', borderWidth: 1, borderColor: '#eee', marginBottom: 15 },
    map: { width: '100%', height: '100%' },
    navigateBtn: { backgroundColor: '#4285F4', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 12, borderRadius: 10, elevation: 3 },
    navigateBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14, marginLeft: 8 },

    // History Button Styles
    historyButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F3E5F5', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#D1C4E9', marginBottom: 20 },
    iconCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#7E57C2', justifyContent: 'center', alignItems: 'center' },
    historyBtnText: { fontSize: 15, fontWeight: 'bold', color: '#333' },
    historyBtnSub: { fontSize: 11, color: '#666' },

    // Rating Styles
    ratingSection: { marginTop: 10 },
    ratingForm: { alignItems: 'center' },
    ratingInput: { width: '100%', backgroundColor: '#F3E5F5', borderRadius: 12, padding: 12, height: 80, textAlignVertical: 'top', marginTop: 15, borderWidth: 1, borderColor: '#D1C4E9' },
    buttonGroup: { flexDirection: 'row', gap: 10, width: '100%' },
    submitRatingBtn: { backgroundColor: '#6A1B9A', padding: 15, borderRadius: 12, marginTop: 15, alignItems: 'center' },
    cancelBtn: { flex: 1, backgroundColor: '#EEE', padding: 15, borderRadius: 12, marginTop: 15, alignItems: 'center' },
    submitText: { color: '#fff', fontWeight: 'bold' },
    cancelText: { color: '#666', fontWeight: 'bold' },
    ratedBox: { alignItems: 'center', padding: 15, backgroundColor: '#F8F9FA', borderRadius: 12, borderWidth: 1, borderColor: '#eee' },
    ratedComment: { fontStyle: 'italic', color: '#4A148C', marginTop: 10, textAlign: 'center' },
    ratedDate: { fontSize: 11, color: '#999', marginTop: 5 },
    actionRow: { flexDirection: 'row', marginTop: 15, gap: 30 },
    editBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    deleteBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    editText: { color: '#7E57C2', fontWeight: 'bold' },
    deleteText: { color: '#EF5350', fontWeight: 'bold' }
});