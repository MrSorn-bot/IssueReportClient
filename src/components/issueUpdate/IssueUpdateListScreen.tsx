import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, Image } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { COLORS } from '../../common';
import {  baseUrlAPI } from '../../common/SD';

// API
import { useGetHistoryByIssueIdQuery, useDeleteUpdateMutation } from '../../redux/apis/issueUpdateApi';

export default function IssueUpdateListScreen() {
    const route = useRoute<any>();
    const navigation = useNavigation<any>();
    const { issueId, currentStatus } = route.params;

    const userInfo = useSelector((state: RootState) => state.userAuthStore);
    const myUserId = userInfo?.id || userInfo?.nameid;

    // API Hooks
    const { data, isLoading, refetch } = useGetHistoryByIssueIdQuery(issueId);
    const [deleteUpdate, { isLoading: isDeleting }] = useDeleteUpdateMutation();

    const history = data?.result || [];

    // ✅ [FIXED] ฟังก์ชันแปลง URL รูปภาพ (ตัด /api ออก และแก้ Slash)
    const getFullImageUrl = (path: string | null) => {
        if (!path) return undefined;
        if (path.startsWith('http')) return path; 
        
        // 1. ตัด '/api' ออกจาก baseUrlAPI
        const rootUrl = baseUrlAPI.replace(/\/api\/?$/, ''); 
        
        // 2. แปลง Backslash (\) เป็น Forward Slash (/)
        let cleanPath = path.replace(/\\/g, '/');

        // 3. เติม / ข้างหน้าถ้าไม่มี
        if (!cleanPath.startsWith('/')) {
            cleanPath = `/${cleanPath}`;
        }

        return `${rootUrl}${cleanPath}`; 
    };

    // Handler: ลบรายการ
    const handleDelete = (id: number) => {
        Alert.alert('ยืนยันการลบ', 'คุณต้องการลบรายการนี้ใช่หรือไม่?', [
            { text: 'ยกเลิก', style: 'cancel' },
            { 
                text: 'ลบ', 
                style: 'destructive', 
                onPress: async () => {
                    try {
                        await deleteUpdate(id).unwrap();
                        Alert.alert("สำเร็จ", "ลบรายการเรียบร้อย");
                    } catch (err) {
                        Alert.alert("ผิดพลาด", "ไม่สามารถลบได้");
                    }
                } 
            }
        ]);
    };

    // Handler: ไปหน้าแก้ไข
    const handleEdit = (item: any) => {
        navigation.navigate('IssueUpdateScreen', {
            mode: 'EDIT', 
            issueId: issueId,
            updateItem: item 
        });
    };

    // Handler: ไปหน้าสร้างใหม่
    const handleCreate = () => {
        navigation.navigate('IssueUpdateScreen', {
            mode: 'CREATE',
            issueId: issueId,
            currentStatus: currentStatus
        });
    };

    const renderItem = ({ item }: { item: any }) => {
        return (
            <View style={styles.card}>
                <View style={styles.headerRow}>
                    <Text style={styles.techName}>{item.technicianName}</Text>
                    <Text style={styles.dateText}>{new Date(item.updatedAt).toLocaleString('th-TH')}</Text>
                </View>

                <Text style={styles.desc}>{item.description}</Text>

                {item.imagePath && (
                    <Image 
                        source={{ uri: getFullImageUrl(item.imagePath) }} 
                        style={styles.image} 
                        resizeMode="cover"
                    />
                )}

                <View style={styles.actionRow}>
                    <TouchableOpacity onPress={() => handleEdit(item)} style={styles.actionBtn}>
                        <MaterialIcons name="edit" size={20} color={COLORS.primary} />
                        <Text style={[styles.actionText, { color: COLORS.primary }]}>แก้ไข</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.actionBtn}>
                        <MaterialIcons name="delete" size={20} color="#F44336" />
                        <Text style={[styles.actionText, { color: '#F44336' }]}>ลบ</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Header + Add Button */}
            <View style={styles.headerContainer}>
                 <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.title}>บันทึกการซ่อม ({history.length})</Text>
                <TouchableOpacity onPress={handleCreate}>
                    <Ionicons name="add-circle" size={32} color={COLORS.primary} />
                </TouchableOpacity>
            </View>

            {isLoading ? (
                <ActivityIndicator size="large" color={COLORS.primary} style={{marginTop: 50}} />
            ) : (
                <FlatList
                    data={history}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderItem}
                    contentContainerStyle={{ padding: 15 }}
                    ListEmptyComponent={<Text style={styles.emptyText}>ยังไม่มีบันทึกการซ่อม</Text>}
                />
            )}
            
            {isDeleting && (
                <View style={styles.loadingOverlay}>
                    <ActivityIndicator size="large" color="#fff" />
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F7FA' },
    headerContainer: { 
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', 
        padding: 15, backgroundColor: '#fff', elevation: 2 
    },
    title: { fontSize: 18, fontWeight: 'bold' },
    card: { 
        backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 15,
        elevation: 2 
    },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
    techName: { fontWeight: 'bold', color: '#333' },
    dateText: { color: '#888', fontSize: 12 },
    desc: { color: '#444', fontSize: 14, lineHeight: 20 },
    image: { width: '100%', height: 150, borderRadius: 8, marginTop: 10, resizeMode: 'cover' },
    actionRow: { 
        flexDirection: 'row', justifyContent: 'flex-end', marginTop: 15, 
        borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 10, gap: 15
    },
    actionBtn: { flexDirection: 'row', alignItems: 'center' },
    actionText: { marginLeft: 5, fontWeight: 'bold', fontSize: 13 },
    emptyText: { textAlign: 'center', marginTop: 50, color: '#999' },
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center', alignItems: 'center'
    }
});