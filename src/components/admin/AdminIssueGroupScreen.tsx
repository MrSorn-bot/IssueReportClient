import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, StatusBar } from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../common'; // ปรับ path ให้ถูกต้อง

export default function AdminIssueGroupScreen() {
    const navigation = useNavigation<any>();

    const MenuCard = ({ title, subtitle, icon, color, onPress }: any) => (
        <TouchableOpacity 
            style={[styles.menuCard, { borderLeftColor: color }]} 
            onPress={onPress}
            activeOpacity={0.9}
        >
            <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
                {icon}
            </View>
            <View style={{flex: 1, marginLeft: 15}}>
                <Text style={styles.cardTitle}>{title}</Text>
                <Text style={styles.cardSubtitle}>{subtitle}</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#ccc" />
        </TouchableOpacity>
    );

    const goToIssueList = (title: string, statuses: string[]) => {
        navigation.navigate('AdminIssueListScreen', { 
            title: title, 
            filterStatus: statuses 
        });
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={COLORS.primary || '#4A90E2'} />
            
            {/* Header */}
            <View style={styles.header}>
                <SafeAreaView edges={['top', 'left', 'right']}>
                    <View style={styles.headerContent}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                            <Ionicons name="arrow-back" size={24} color="#fff" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>จัดการงานซ่อม</Text>
                        <View style={{width: 30}} /> 
                    </View>
                </SafeAreaView>
            </View>

            {/* Content */}
            <ScrollView contentContainerStyle={{ padding: 20 }}>
                
                <Text style={styles.sectionTitle}>เลือกดูตามสถานะ</Text>

                {/* 1. งานใหม่ / รออนุมัติ */}
                <MenuCard 
                    title="งานใหม่ / รออนุมัติ" 
                    subtitle="Pending, Requested"
                    color="#FF9800"
                    icon={<MaterialIcons name="new-releases" size={28} color="#FF9800" />}
                    onPress={() => goToIssueList('งานใหม่ / รออนุมัติ', ['Pending', 'Requested'])}
                />

                {/* 2. งานที่มอบหมายแล้ว / กำลังทำ */}
                <MenuCard 
                    title="งานที่กำลังดำเนินการ" 
                    subtitle="Assigned, InProgress"
                    color="#2196F3"
                    icon={<MaterialIcons name="pending-actions" size={28} color="#2196F3" />}
                    onPress={() => goToIssueList('งานที่กำลังดำเนินการ', ['Assigned', 'InProgress'])}
                />

                {/* 3. งานเสร็จสิ้น */}
                <MenuCard 
                    title="งานที่เสร็จสิ้น" 
                    subtitle="Completed"
                    color="#4CAF50"
                    icon={<MaterialIcons name="check-circle" size={28} color="#4CAF50" />}
                    onPress={() => goToIssueList('งานที่เสร็จสิ้น', ['Completed'])}
                />

                {/* 4. งานยกเลิก / ปฏิเสธ */}
                <MenuCard 
                    title="งานที่ยกเลิก" 
                    subtitle="Cancelled, Rejected"
                    color="#F44336"
                    icon={<MaterialIcons name="cancel" size={28} color="#F44336" />}
                    onPress={() => goToIssueList('งานที่ยกเลิก', ['Cancelled', 'Rejected'])}
                />

                {/* 5. ดูทั้งหมด */}
                <MenuCard 
                    title="ดูรายการทั้งหมด" 
                    subtitle="ทุกสถานะ"
                    color="#607D8B"
                    icon={<MaterialIcons name="list-alt" size={28} color="#607D8B" />}
                    onPress={() => goToIssueList('รายการทั้งหมด', ['All'])}
                />

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F7FA' },
    header: {
        backgroundColor: COLORS.primary || '#4A90E2',
        paddingBottom: 20, paddingHorizontal: 20, paddingTop: 10,
        borderBottomLeftRadius: 20, borderBottomRightRadius: 20, elevation: 4
    },
    headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
    backButton: { padding: 5 },
    headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
    sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#666', marginBottom: 15, marginLeft: 5 },
    menuCard: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 15,
        borderLeftWidth: 5,
        shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, elevation: 2
    },
    iconContainer: { width: 50, height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
    cardSubtitle: { fontSize: 12, color: '#888', marginTop: 2 },
});