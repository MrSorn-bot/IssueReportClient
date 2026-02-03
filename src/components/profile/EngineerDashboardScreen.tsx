import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AntDesign, MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../../common'; // ตรวจสอบ Path ให้ถูกต้อง

// Mock Data (ข้อมูลจำลอง) - เดี๋ยวคุณค่อยเปลี่ยนไปใช้ API จริง
const myJobs = [
    { id: '1', title: 'ซ่อมแอร์ อาคาร 5', status: 'In Progress', date: '2025-01-30' },
    { id: '2', title: 'เปลี่ยนหลอดไฟ ห้องประชุม', status: 'Pending', date: '2025-01-31' },
    { id: '3', title: 'ซ่อมท่อน้ำ ชั้น 2', status: 'Completed', date: '2025-01-28' },
];

export default function EngineerDashboardScreen() {
    const navigation = useNavigation<any>();

    const renderJobItem = ({ item }: any) => (
        <TouchableOpacity 
            style={styles.jobCard}
            onPress={() => console.log("Go to Job Detail", item.id)} // ลิงก์ไปหน้า Detail ได้
        >
            <View style={styles.jobIcon}>
                <AntDesign name="tool" size={24} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={styles.jobTitle}>{item.title}</Text>
                <Text style={styles.jobDate}>{item.date}</Text>
            </View>
            <View style={[styles.statusBadge, { 
                backgroundColor: item.status === 'Completed' ? '#4CAF50' : item.status === 'In Progress' ? '#FF9800' : '#F44336' 
            }]}>
                <Text style={styles.statusText}>{item.status}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <AntDesign name="arrowleft" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Engineer Dashboard</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={{ padding: 20 }}>
                {/* Stats Cards */}
                <Text style={styles.sectionTitle}>Overview</Text>
                <View style={styles.statsContainer}>
                    <View style={[styles.statCard, { backgroundColor: '#E3F2FD' }]}>
                        <Text style={styles.statNumber}>12</Text>
                        <Text style={styles.statLabel}>Total Jobs</Text>
                    </View>
                    <View style={[styles.statCard, { backgroundColor: '#FFF3E0' }]}>
                        <Text style={styles.statNumber}>3</Text>
                        <Text style={styles.statLabel}>In Progress</Text>
                    </View>
                </View>

                {/* Task List */}
                <View style={{ marginTop: 20 }}>
                    <Text style={styles.sectionTitle}>My Assignments</Text>
                    <FlatList
                        data={myJobs}
                        keyExtractor={item => item.id}
                        renderItem={renderJobItem}
                        scrollEnabled={false} // ให้ ScrollView หลักจัดการ
                    />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 10 },
    headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, color: '#444' },
    statsContainer: { flexDirection: 'row', justifyContent: 'space-between', gap: 15 },
    statCard: { flex: 1, padding: 20, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    statNumber: { fontSize: 24, fontWeight: 'bold', color: '#333' },
    statLabel: { fontSize: 14, color: '#666', marginTop: 5 },
    
    // Job Card Styles
    jobCard: { 
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#f9f9f9', 
        padding: 15, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#eee' 
    },
    jobIcon: { 
        width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.primary || '#007AFF', 
        alignItems: 'center', justifyContent: 'center', marginRight: 15 
    },
    jobTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
    jobDate: { fontSize: 12, color: '#888' },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
    statusText: { color: '#fff', fontSize: 10, fontWeight: 'bold' }
});