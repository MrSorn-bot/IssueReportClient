import React, { useState, useMemo } from 'react';
import { 
    View, Text, StyleSheet, ScrollView, TouchableOpacity, 
    FlatList, ActivityIndicator, Alert, RefreshControl 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AntDesign, MaterialIcons, FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';

// Import ของเรา
import { COLORS } from '../../common';
import { SD_Status } from '../../common/SD';
import { RootState } from '../../redux/store';
import { useGetAllIssuesQuery, useUpdateIssueStatusMutation } from '../../redux/apis/issueApi';

export default function EngineerDashboardScreen() {
    const navigation = useNavigation<any>();
    
    // 1. ดึงข้อมูล User (ช่าง) จาก Redux
const userInfo = useSelector((state: RootState) => state.userAuthStore);

    // 2. State สำหรับ Tab (งานของฉัน / งานส่วนกลาง)
    const [activeTab, setActiveTab] = useState<'MyJobs' | 'Pool'>('MyJobs');

    // 3. เรียก API ดึงงานทั้งหมด
    const { data: issuesData, isLoading, refetch, isFetching } = useGetAllIssuesQuery(undefined, {
        refetchOnMountOrArgChange: true
    });

    // 4. Mutation อัปเดตสถานะ
    const [updateStatus, { isLoading: isUpdating }] = useUpdateIssueStatusMutation();

    // 5. Logic แยกประเภทงาน (Filter)
    const { myActiveJobs, poolIssues, stats } = useMemo(() => {
        if (!issuesData?.result) return { myActiveJobs: [], poolIssues: [], stats: { total: 0, inProgress: 0, pending: 0 } };

        const all = issuesData.result;

        // งานของฉัน (ที่ได้รับมอบหมาย หรือ กำลังทำ)
        const myActive = all.filter((i: any) => 
            i.assignedToId === userInfo.id && 
            (i.status === SD_Status.ASSIGNED || i.status === SD_Status.IN_PROGRESS)
        );

        // งานส่วนกลาง (Pending)
        const pool = all.filter((i: any) => i.status === SD_Status.PENDING);

        return {
            myActiveJobs: myActive,
            poolIssues: pool,
            stats: {
                total: myActive.length,
                inProgress: myActive.filter((i:any) => i.status === SD_Status.IN_PROGRESS).length,
                pending: pool.length
            }
        };
    }, [issuesData, userInfo.id]);

    // ฟังก์ชันอัปเดตสถานะงาน
    const handleUpdateStatus = (issueId: number, nextStatus: string) => {
        Alert.alert("ยืนยัน", `ต้องการเปลี่ยนสถานะเป็น ${nextStatus} หรือไม่?`, [
            { text: "ยกเลิก", style: "cancel" },
            { 
                text: "ยืนยัน", 
                onPress: async () => {
                    try {
                        await updateStatus({ id: issueId, status: nextStatus }).unwrap();
                    } catch (err) {
                        Alert.alert("Error", "ไม่สามารถอัปเดตงานได้");
                    }
                } 
            }
        ]);
    };

    // Render การ์ดงาน
    const renderJobItem = ({ item }: any) => {
        const isMyJob = activeTab === 'MyJobs';
        
        // กำหนดสีตามสถานะ
        let badgeColor = '#757575';
        if (item.status === SD_Status.IN_PROGRESS) badgeColor = '#FF9800'; // ส้ม
        if (item.status === SD_Status.ASSIGNED) badgeColor = '#2196F3';   // ฟ้า
        if (item.status === SD_Status.PENDING) badgeColor = '#9E9E9E';    // เทา

        return (
            <View style={styles.jobCard}>
                {/* Header Card */}
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    <View style={[styles.jobIcon, { backgroundColor: badgeColor }]}>
                        <AntDesign name="tool" size={20} color="#fff" />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.jobTitle}>{item.title}</Text>
                        <Text style={styles.jobDate}>{item.locationName} • {new Date(item.createdAt).toLocaleDateString()}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: badgeColor + '20' }]}>
                        <Text style={[styles.statusText, { color: badgeColor }]}>{item.status}</Text>
                    </View>
                </View>

                <Text style={styles.descText} numberOfLines={2}>{item.description}</Text>

                {/* ปุ่ม Action (แสดงเฉพาะงานของฉัน) */}
                <View style={styles.actionRow}>
                    <TouchableOpacity 
                        style={styles.detailBtn}
                        onPress={() => navigation.navigate("AdminIssueDetailScreen", { id: item.id })}
                    >
                        <Text style={{ fontSize: 12, color: '#555' }}>รายละเอียด</Text>
                    </TouchableOpacity>

                    {isMyJob && item.status === SD_Status.ASSIGNED && (
                        <TouchableOpacity 
                            style={[styles.actionBtn, { backgroundColor: '#FF9800' }]}
                            onPress={() => handleUpdateStatus(item.id, SD_Status.IN_PROGRESS)}
                        >
                            <Text style={styles.actionBtnText}>เริ่มงาน</Text>
                        </TouchableOpacity>
                    )}

                    {isMyJob && item.status === SD_Status.IN_PROGRESS && (
                        <TouchableOpacity 
                            style={[styles.actionBtn, { backgroundColor: '#4CAF50' }]}
                            onPress={() => handleUpdateStatus(item.id, SD_Status.COMPLETED)}
                        >
                            <Text style={styles.actionBtnText}>ปิดงาน</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <AntDesign name="arrowleft" size={24} color="#333" />
                </TouchableOpacity>
                <View>
                    <Text style={styles.headerTitle}>Engineer Dashboard</Text>
                    <Text style={styles.subHeader}>สวัสดี, {userInfo.firstName}</Text>
                </View>
                <TouchableOpacity onPress={() => navigation.navigate('TechnicianUpsertScreen', { id: userInfo.id })}>
                    <FontAwesome5 name="user-circle" size={24} color={COLORS.primary} />
                </TouchableOpacity>
            </View>

            <ScrollView 
                contentContainerStyle={{ padding: 20, paddingBottom: 50 }}
                refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} />}
            >
                {/* Stats Cards (Overview) */}
                <Text style={styles.sectionTitle}>Overview</Text>
                <View style={styles.statsContainer}>
                    <View style={[styles.statCard, { backgroundColor: '#E3F2FD' }]}>
                        <Text style={[styles.statNumber, {color: '#1565C0'}]}>{stats.total}</Text>
                        <Text style={styles.statLabel}>งานของฉัน</Text>
                    </View>
                    <View style={[styles.statCard, { backgroundColor: '#FFF3E0' }]}>
                        <Text style={[styles.statNumber, {color: '#EF6C00'}]}>{stats.inProgress}</Text>
                        <Text style={styles.statLabel}>กำลังทำ</Text>
                    </View>
                    <View style={[styles.statCard, { backgroundColor: '#F5F5F5' }]}>
                        <Text style={[styles.statNumber, {color: '#616161'}]}>{stats.pending}</Text>
                        <Text style={styles.statLabel}>งานว่าง</Text>
                    </View>
                </View>

                {/* Tabs */}
                <View style={styles.tabContainer}>
                    <TouchableOpacity 
                        style={[styles.tabBtn, activeTab === 'MyJobs' && styles.activeTabBtn]}
                        onPress={() => setActiveTab('MyJobs')}
                    >
                        <Text style={[styles.tabText, activeTab === 'MyJobs' && styles.activeTabText]}>
                            งานของฉัน ({stats.total})
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={[styles.tabBtn, activeTab === 'Pool' && styles.activeTabBtn]}
                        onPress={() => setActiveTab('Pool')}
                    >
                        <Text style={[styles.tabText, activeTab === 'Pool' && styles.activeTabText]}>
                            งานว่าง ({stats.pending})
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Task List */}
                <View style={{ marginTop: 10 }}>
                    {isLoading ? (
                        <ActivityIndicator size="large" color={COLORS.primary} style={{marginTop: 20}} />
                    ) : (
                        <FlatList
                            data={activeTab === 'MyJobs' ? myActiveJobs : poolIssues}
                            keyExtractor={item => item.id.toString()}
                            renderItem={renderJobItem}
                            scrollEnabled={false} // ให้ ScrollView หลักจัดการ
                            ListEmptyComponent={
                                <View style={{alignItems:'center', marginTop: 30}}>
                                    <Text style={{color: '#999'}}>ไม่มีรายการในหมวดนี้</Text>
                                </View>
                            }
                        />
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
    headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
    subHeader: { fontSize: 12, color: '#666' },
    
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, color: '#444' },
    
    // Stats
    statsContainer: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, marginBottom: 20 },
    statCard: { flex: 1, padding: 15, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    statNumber: { fontSize: 20, fontWeight: 'bold' },
    statLabel: { fontSize: 12, color: '#666', marginTop: 2 },
    
    // Tabs
    tabContainer: { flexDirection: 'row', backgroundColor: '#f5f5f5', borderRadius: 8, padding: 4, marginBottom: 15 },
    tabBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 6 },
    activeTabBtn: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 2, elevation: 1 },
    tabText: { fontSize: 14, color: '#888', fontWeight: '600' },
    activeTabText: { color: COLORS.primary },

    // Job Card Styles
    jobCard: { 
        backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 15, 
        borderWidth: 1, borderColor: '#eee',
        shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, elevation: 2
    },
    jobIcon: { 
        width: 36, height: 36, borderRadius: 18, 
        alignItems: 'center', justifyContent: 'center', marginRight: 12 
    },
    jobTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
    jobDate: { fontSize: 12, color: '#888', marginTop: 2 },
    
    statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
    statusText: { fontSize: 10, fontWeight: 'bold' },

    descText: { fontSize: 13, color: '#666', marginTop: 10, marginBottom: 10 },

    // Action Buttons
    actionRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 5 },
    detailBtn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6, borderWidth: 1, borderColor: '#ddd' },
    actionBtn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6 },
    actionBtnText: { color: '#fff', fontSize: 12, fontWeight: 'bold' }
});