import React from 'react';
import { 
    View, Text, StyleSheet, Image, ScrollView, 
    TouchableOpacity, SafeAreaView, Dimensions 
} from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { COLORS } from '../../common';
import { baseUrlAPI } from '../../common/SD';

const { width } = Dimensions.get('window');

export default function IssueUpdateDetailScreen() {
    const navigation = useNavigation();
    const route = useRoute<any>();
    
    // รับข้อมูลที่ส่งมาจากหน้า List
    // recordNo ในที่นี้คือ item.id (Ref ID) ที่เราส่งมาจากหน้า List
    const { item, recordNo } = route.params; 
    const serverUrl = baseUrlAPI.replace('/api', '');

    // ตรวจสอบชื่อช่าง (Backend ส่งมาเป็น technicianName)
    const techName = item.technicianName || item.userName || 'Unknown';

    return (
        <SafeAreaView style={styles.container}>
            {/* 1. Header (Clean White) */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>รายละเอียดการบันทึก</Text>
                <View style={{width: 40}} />
            </View>

            <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
                
                {/* 2. Image Section */}
                <View style={styles.imageWrapper}>
                    {item.imagePath ? (
                        <Image 
                            source={{ 
                                uri: item.imagePath.startsWith('http') 
                                    ? item.imagePath 
                                    : `${serverUrl}/${item.imagePath}` 
                            }} 
                            style={styles.fullImage} 
                            resizeMode="contain"
                        />
                    ) : (
                        <View style={styles.noImage}>
                            <Ionicons name="image-outline" size={80} color="#ddd" />
                            <Text style={styles.noImageText}>ไม่มีรูปภาพประกอบ</Text>
                        </View>
                    )}
                </View>

                {/* 3. Content Section */}
                <View style={styles.contentContainer}>
                    
                    {/* Header Row: Ref ID & Date */}
                    <View style={styles.metaRow}>
                        <View style={styles.refBadge}>
                            <MaterialIcons name="vpn-key" size={14} color={COLORS.primary} />
                            <Text style={styles.refText}>Ref ID: {recordNo}</Text>
                        </View>
                        <Text style={styles.dateText}>
                            {new Date(item.updatedAt).toLocaleString('th-TH')}
                        </Text>
                    </View>

                    {/* Description Title */}
                    <Text style={styles.sectionTitle}>รายละเอียด / สิ่งที่ดำเนินการ</Text>
                    
                    {/* ✅ Description Content (ใช้ item.description) */}
                    <View style={styles.descriptionBox}>
                        <Text style={styles.descriptionText}>
                            {item.description || item.comment || '- ไม่มีการระบุรายละเอียด -'}
                        </Text>
                    </View>

                    <View style={styles.divider} />

                    {/* Info Rows */}
                    <View style={styles.infoRow}>
                        <View style={styles.infoIconBg}>
                            <Ionicons name="person" size={18} color="#666" />
                        </View>
                        <View>
                            <Text style={styles.infoLabel}>ผู้บันทึกข้อมูล</Text>
                            <Text style={styles.infoValue}>{techName}</Text>
                        </View>
                    </View>

                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

// Helper Color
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

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F9F9F9' },
    
    // Header
    header: { 
        height: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', 
        paddingHorizontal: 15, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee',
        elevation: 2 
    },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
    backBtn: { padding: 8 },

    // Image
    imageWrapper: { 
        width: '100%', height: 300, backgroundColor: '#eee', 
        justifyContent: 'center', alignItems: 'center',
        borderBottomWidth: 1, borderBottomColor: '#ddd'
    },
    fullImage: { width: '100%', height: '100%', backgroundColor: '#000' }, // พื้นหลังดำเฉพาะส่วนรูป เพื่อให้รูปชัด
    noImage: { alignItems: 'center' },
    noImageText: { color: '#999', marginTop: 10, fontSize: 14 },

    // Content
    contentContainer: { padding: 20, backgroundColor: '#fff' },

    // Meta Data
    metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    refBadge: { 
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#E3F2FD', 
        paddingVertical: 4, paddingHorizontal: 10, borderRadius: 6 
    },
    refText: { color: COLORS.primary, fontWeight: 'bold', marginLeft: 5, fontSize: 12 },
    dateText: { color: '#888', fontSize: 12 },

    // Description
    sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 10 },
    descriptionBox: { 
        backgroundColor: '#fafafa', padding: 15, borderRadius: 10, 
        borderWidth: 1, borderColor: '#f0f0f0', minHeight: 80 
    },
    descriptionText: { fontSize: 15, color: '#333', lineHeight: 24 },

    divider: { height: 1, backgroundColor: '#eee', marginVertical: 20 },

    // Info Rows
    infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
    infoIconBg: { 
        width: 36, height: 36, borderRadius: 18, backgroundColor: '#f0f0f0', 
        justifyContent: 'center', alignItems: 'center', marginRight: 12 
    },
    infoLabel: { fontSize: 12, color: '#888', marginBottom: 2 },
    infoValue: { fontSize: 15, fontWeight: '500', color: '#333' },

    // Status
    statusTag: { 
        alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, 
        borderRadius: 4, marginTop: 2 
    },
    statusText: { color: '#fff', fontWeight: 'bold', fontSize: 12 }
});