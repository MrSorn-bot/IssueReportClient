import React, { useState } from 'react';
import { 
    View, Text, FlatList, StyleSheet, TouchableOpacity, 
    ActivityIndicator, Image, Alert, Modal, TextInput 
} from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store'; 
import * as ImagePicker from 'expo-image-picker';

// API Hooks
import { 
    useGetHistoryByIssueIdQuery, 
    useCreateUpdateMutation,
    useEditUpdateMutation,
    useDeleteUpdateMutation    
} from '../../redux/apis/issueUpdateApi';

import { baseUrlAPI, SD_Roles } from '../../common/SD';
import { COLORS } from '../../common';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function IssueUpdateListScreen() {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    
    const { issueId, currentStatus } = route.params;

    // 1. Check Permissions
    const userInfo = useSelector((state: RootState) => state.userAuthStore);
    const userRole = userInfo?.role; 
    const canEdit = userRole === SD_Roles.ENGINEER || userRole === SD_Roles.ADMIN;

    // --- API Hooks ---
    const { data, isLoading, refetch } = useGetHistoryByIssueIdQuery(issueId);
    const [createUpdate, { isLoading: isCreating }] = useCreateUpdateMutation();
    const [editUpdate, { isLoading: isEditing }] = useEditUpdateMutation();
    const [deleteUpdate] = useDeleteUpdateMutation();

    // --- State ---
    const [modalVisible, setModalVisible] = useState(false); 
    
    // ✅ เปลี่ยนชื่อ State ให้ตรงกับ Backend (description)
    const [description, setDescription] = useState('');
    const [image, setImage] = useState<any>(null);
    const [editingItem, setEditingItem] = useState<any>(null); 

    // Sort เรียงจาก ID มากไปน้อย (ล่าสุดอยู่บน)
    const historyList = data?.result?.slice().sort((a:any, b:any) => b.id - a.id) || [];
    const serverUrl = baseUrlAPI.replace('/api', '');

    // --- Actions ---

    const handleAddPress = () => {
        setEditingItem(null); 
        setDescription(''); // Clear description
        setImage(null);
        setModalVisible(true);
    };

    const handleEditPress = (item: any) => {
        setEditingItem(item); 
        // ✅ ดึงค่าจาก item.description (ไม่ใช่ item.comment)
        setDescription(item.description || ''); 
        setImage(null); 
        setModalVisible(true);
    };

    const handleViewPress = (item: any) => {
        // ใช้ ID เป็น Ref No. เพื่อความแน่นอน
        navigation.navigate('IssueUpdateDetailScreen', { 
            item: item,
            recordNo: item.id 
        });
    };

    // --- Image Picker ---
    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
        });

        if (!result.canceled) {
            setImage(result.assets[0]);
        }
    };

    // --- Submit ---
    const handleSubmit = async () => {
        if (!description && !image && !editingItem) {
            Alert.alert('แจ้งเตือน', 'กรุณาใส่รายละเอียด หรือแนบรูปภาพ');
            return;
        }

        try {
            if (editingItem) {
                // ✅ Update
                const payload: any = {
                    id: editingItem.id,
                    description: description, // ส่ง description
                };
                if (image) {
                    payload.newImage = {
                        uri: image.uri,
                        fileName: image.fileName || 'edit.jpg',
                        mimeType: image.mimeType || 'image/jpeg',
                    };
                }
                await editUpdate(payload).unwrap();
                Alert.alert("สำเร็จ", "แก้ไขข้อมูลเรียบร้อย");
            } else {
                // ✅ Create
                const payload = {
                    issueId: Number(issueId),
                    description: description, // ส่ง description
                    newStatus: currentStatus, 
                    image: image ? {
                        uri: image.uri,
                        fileName: image.fileName || 'update.jpg',
                        mimeType: image.mimeType || 'image/jpeg',
                    } : undefined
                };
                await createUpdate(payload).unwrap();
                Alert.alert("สำเร็จ", "เพิ่มประวัติเรียบร้อย");
            }
            
            setModalVisible(false);
            setDescription('');
            setImage(null);
            setEditingItem(null);
            refetch(); 

        } catch (error) {
            console.error("Submit Error:", error);
            Alert.alert('Error', 'ทำรายการไม่สำเร็จ');
        }
    };

    // --- Delete ---
    const handleDelete = (updateId: number) => {
        Alert.alert('ยืนยันการลบ', 'คุณต้องการลบรายการนี้ใช่หรือไม่?', [
            { text: 'ยกเลิก', style: 'cancel' },
            { 
                text: 'ลบ', 
                style: 'destructive', 
                onPress: async () => {
                    try {
                        await deleteUpdate(updateId).unwrap();
                        refetch();
                    } catch (err) { Alert.alert('Error', 'ลบไม่สำเร็จ'); }
                }
            }
        ]);
    };

    // --- Render Item ---
    const renderItem = ({ item }: { item: any }) => {
        // ใช้ ID จาก DB เป็นเลข Ref
        const fixedRecordId = item.id; 

        // ตรวจสอบชื่อช่าง (Backend ส่งมาเป็น technicianName)
        const techName = item.technicianName || item.userName || 'Unknown';

        return (
            
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <View style={{flexDirection:'row', alignItems:'center'}}>
                        <View style={styles.userIconBg}>
                             <Ionicons name="person" size={18} color="#fff" />
                        </View>
                        <View style={{marginLeft: 10}}>
                            <Text style={styles.userName}>{techName}</Text>
                            <Text style={styles.dateText}>
                                {new Date(item.updatedAt).toLocaleString('th-TH')}
                            </Text>
                        </View>
                    </View>
                </View>

                <Text style={styles.comment} numberOfLines={2}>
                    {item.description || '-'}
                </Text>
                
                {item.imagePath && (
                    <Image 
                        source={{ uri: item.imagePath.startsWith('http') ? item.imagePath : `${serverUrl}/${item.imagePath}` }} 
                        style={styles.previewCardImage} 
                    />
                )}

                <View style={styles.actionRow}>
                    <TouchableOpacity 
                        style={[styles.actionBtn, { backgroundColor: '#E3F2FD' }]} 
                        onPress={() => handleViewPress(item)}
                    >
                        <Ionicons name="eye" size={20} color={COLORS.primary} />
                        <Text style={[styles.actionText, { color: COLORS.primary }]}>ดูรายละเอียด</Text>
                    </TouchableOpacity>

                    {canEdit && (
                        <View style={{flexDirection:'row', gap: 8}}>
                            <TouchableOpacity 
                                style={[styles.actionBtn, { backgroundColor: '#FFF8E1' }]} 
                                onPress={() => handleEditPress(item)}
                            >
                                <MaterialIcons name="edit" size={20} color="#FFA000" />
                            </TouchableOpacity>

                            <TouchableOpacity 
                                style={[styles.actionBtn, { backgroundColor: '#FFEBEE' }]} 
                                onPress={() => handleDelete(item.id)}
                            >
                                <Ionicons name="trash-outline" size={20} color="#D32F2F" />
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </View>
        );
    };

    if (isLoading) return <ActivityIndicator size="large" style={styles.center} color={COLORS.primary} />;

    return (
        <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.container}>
            <View style={styles.headerBar}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={{padding:5}}>
                    <Ionicons name="arrow-back" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>ประวัติการซ่อม ({historyList.length})</Text>
                <View style={{width:30}}/>
            </View>

            <FlatList
                data={historyList}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderItem}
                contentContainerStyle={{ padding: 15, paddingBottom: 100 }}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <MaterialIcons name="history-toggle-off" size={60} color="#ccc" />
                        <Text style={styles.emptyText}>ยังไม่มีประวัติการดำเนินการ</Text>
                    </View>
                }
            />

            {canEdit && (
                <TouchableOpacity style={styles.fab} onPress={handleAddPress}>
                    <Ionicons name="add" size={32} color="#fff" />
                </TouchableOpacity>
            )}

            {/* Modal Form */}
            <Modal visible={modalVisible} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeaderRow}>
                             <Text style={styles.modalTitle}>
                                 {editingItem ? 'แก้ไขข้อมูล' : 'เพิ่มความคืบหน้า'}
                             </Text>
                             <TouchableOpacity onPress={() => setModalVisible(false)}>
                                 <Ionicons name="close" size={24} color="#666" />
                             </TouchableOpacity>
                        </View>
                        
                        <Text style={styles.label}>รายละเอียด:</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="ระบุรายละเอียดการดำเนินการ..."
                            multiline
                            numberOfLines={3}
                            // ✅ Bind กับ description state
                            value={description} 
                            onChangeText={setDescription}
                        />

                        <Text style={styles.label}>
                            {editingItem ? 'เปลี่ยนรูปภาพ (ถ้าต้องการ):' : 'รูปภาพประกอบ (ถ้ามี):'}
                        </Text>
                        <TouchableOpacity style={styles.imageBtn} onPress={pickImage}>
                            <Ionicons name="image" size={24} color="#555" />
                            <Text style={{marginLeft: 10, color:'#555'}}>
                                {image ? 'เปลี่ยนรูปภาพที่เลือก' : 'เลือกรูปภาพ'}
                            </Text>
                        </TouchableOpacity>

                        {image && (
                            <Image source={{ uri: image.uri }} style={styles.previewImage} />
                        )}

                        {editingItem && editingItem.imagePath && !image && (
                            <View style={{marginTop: 10}}>
                                <Text style={{fontSize:12, color:'#999', marginBottom:5}}>รูปภาพเดิม:</Text>
                                <Image 
                                    source={{ uri: editingItem.imagePath.startsWith('http') ? editingItem.imagePath : `${serverUrl}/${editingItem.imagePath}` }} 
                                    style={[styles.previewImage, { opacity: 0.7 }]} 
                                />
                            </View>
                        )}

                        <View style={styles.modalActions}>
                            <TouchableOpacity style={[styles.btn, styles.cancelBtn]} onPress={() => setModalVisible(false)}>
                                <Text style={styles.btnTextCancel}>ยกเลิก</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={[styles.btn, styles.saveBtn]} 
                                onPress={handleSubmit} 
                                disabled={isCreating || isEditing}
                            >
                                {(isCreating || isEditing) ? (
                                    <ActivityIndicator color="#fff"/> 
                                ) : (
                                    <Text style={styles.btnTextSave}>บันทึก</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F7FA' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    
    headerBar: { 
        flexDirection: 'row', justifyContent:'space-between', alignItems:'center', 
        padding: 15, backgroundColor:'#fff', elevation: 3, paddingTop: 15 
    },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },

    card: { 
        backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 15, 
        elevation: 2, shadowColor: '#000', shadowOffset:{width:0, height:1}, shadowOpacity:0.1 
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    userIconBg: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#90A4AE', justifyContent: 'center', alignItems: 'center' },
    userName: { fontWeight: 'bold', fontSize: 14, color: '#333' },
    dateText: { fontSize: 11, color: '#888' },

    recordContainer: { 
        flexDirection: 'row', alignItems: 'center', 
        backgroundColor: '#E3F2FD', paddingVertical: 4, paddingHorizontal: 8, 
        borderRadius: 6, alignSelf: 'flex-start', marginBottom: 8 
    },
    recordTitle: { fontSize: 12, fontWeight: 'bold', color: COLORS.primary, marginLeft: 5 },

    comment: { fontSize: 14, color: '#444', lineHeight: 20, marginBottom: 10 },
    previewCardImage: { width: '100%', height: 150, borderRadius: 8, resizeMode: 'cover', backgroundColor: '#f0f0f0', marginBottom: 10 },

    actionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 5, borderTopWidth:1, borderTopColor:'#f0f0f0', paddingTop: 10 },
    actionBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6 },
    actionText: { fontSize: 12, fontWeight: 'bold', marginLeft: 5 },

    fab: {
        position: 'absolute', bottom: 30, right: 25,
        width: 60, height: 60, borderRadius: 30,
        backgroundColor: COLORS.primary || '#007AFF',
        justifyContent: 'center', alignItems: 'center',
        elevation: 6, shadowColor: '#000', shadowOffset: {width:0, height:3}, shadowOpacity:0.3
    },

    emptyContainer: { alignItems: 'center', marginTop: 80 },
    emptyText: { marginTop: 15, color: '#999', fontSize: 16 },

    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
    modalContent: { backgroundColor: '#fff', borderRadius: 16, padding: 20, elevation: 5 },
    modalHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
    label: { fontSize: 14, fontWeight: 'bold', color: '#555', marginTop: 10, marginBottom: 5 },
    input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, minHeight: 80, textAlignVertical: 'top', backgroundColor: '#FAFAFA', fontSize: 16 },
    imageBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, marginTop: 5, borderStyle: 'dashed', backgroundColor: '#FAFAFA' },
    previewImage: { width: '100%', height: 150, borderRadius: 8, marginTop: 15, resizeMode: 'cover' },
    modalActions: { flexDirection: 'row', marginTop: 25, gap: 10 },
    btn: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    cancelBtn: { backgroundColor: '#f5f5f5', borderWidth: 1, borderColor: '#ddd' },
    saveBtn: { backgroundColor: COLORS.primary || '#007AFF' },
    btnTextCancel: { color: '#333', fontWeight: 'bold' },
    btnTextSave: { color: '#fff', fontWeight: 'bold' },
});