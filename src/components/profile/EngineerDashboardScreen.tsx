import React from 'react';
import { 
    View, Text, TouchableOpacity, StyleSheet, 
    StatusBar, ScrollView, Dimensions, Image 
} from 'react-native';
import { MaterialIcons, Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../common';
import { RootState } from '../../redux/store';

const { width } = Dimensions.get('window');

export default function EngineerDashboardScreen() {
    const navigation = useNavigation<any>();
    const userInfo = useSelector((state: RootState) => state.userAuthStore);

    const MenuCard = ({ title, subtitle, icon, color, onPress }: any) => (
        <TouchableOpacity 
            style={[styles.menuCard, { borderLeftColor: color, borderLeftWidth: 5 }]} 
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

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
            
            {/* Header Section */}
            <View style={styles.header}>
                <SafeAreaView edges={['top', 'left', 'right']}>
                    <View style={styles.headerContent}>
                        {/* ✅ ปรับปรุงส่วนซ้าย: เพิ่มปุ่ม Back + ข้อความให้อยู่ด้วยกัน */}
                        <View style={{flexDirection: 'row', alignItems: 'center'}}>
                            <TouchableOpacity 
                                onPress={() => navigation.goBack()} 
                                style={styles.backButton}
                            >
                                <Ionicons name="arrow-back" size={24} color="#fff" />
                            </TouchableOpacity>
                            
                            <View>
                                <Text style={styles.welcomeText}>สวัสดี, {userInfo?.firstName || 'Engineer'}</Text>
                                <Text style={styles.appTitle}>ระบบแจ้งซ่อม (ช่าง)</Text>
                            </View>
                        </View>

                        {/* ปุ่ม Profile ด้านขวา (เหมือนเดิม) */}
                        <TouchableOpacity style={styles.profileButton}>
                            <FontAwesome5 name="user-alt" size={20} color={COLORS.primary} />
                        </TouchableOpacity>
                    </View>
                </SafeAreaView>
                {/* Background Decor */}
                <View style={styles.headerCircle} />
            </View>

            {/* Content / Menu */}
            <ScrollView contentContainerStyle={styles.contentContainer}>
                
                <Text style={styles.sectionTitle}>เมนูการจัดการ</Text>

                {/* ปุ่ม 1: งานของฉัน (My Jobs) */}
                <MenuCard 
                    title="จัดการงานของฉัน" 
                    subtitle="ดูรายการงานที่ได้รับมอบหมาย, อัปเดตสถานะ"
                    color="#2196F3"
                    icon={<MaterialIcons name="assignment-ind" size={28} color="#2196F3" />}
                    onPress={() => navigation.navigate('EngineerMyJobsScreen')} 
                />

                {/* ปุ่ม 2: งานใหม่/งานว่าง (Available Jobs) */}
                <MenuCard 
                    title="งานใหม่ (ว่าง)" 
                    subtitle="ค้นหาและกดรับงานใหม่"
                    color="#FF9800"
                    icon={<MaterialIcons name="new-releases" size={28} color="#FF9800" />}
                    // onPress={() => navigation.navigate('EngineerAvailableJobsScreen')} // สร้างหน้านี้เพิ่มในอนาคต
                    onPress={() => alert('ฟีเจอร์นี้กำลังพัฒนา')}
                />

                {/* ปุ่ม 3: ประวัติงาน (History) */}
                <MenuCard 
                    title="ประวัติงานทั้งหมด" 
                    subtitle="ดูงานที่ทำเสร็จแล้วย้อนหลัง"
                    color="#4CAF50"
                    icon={<MaterialIcons name="history" size={28} color="#4CAF50" />}
                    // คุณสามารถใช้หน้า MyJobs แล้ว Filter เฉพาะ Completed ก็ได้
                    onPress={() => navigation.navigate('EngineerMyJobsScreen', { filter: 'Completed' })} 
                />

                {/* ปุ่ม 4: ข้อมูลส่วนตัว */}
                <MenuCard 
                    title="ข้อมูลส่วนตัว" 
                    subtitle="แก้ไขโปรไฟล์, ความเชี่ยวชาญ"
                    color="#9C27B0"
                    icon={<FontAwesome5 name="user-cog" size={24} color="#9C27B0" />}
                    onPress={() => navigation.navigate('TechnicianUpsertScreen', { id: userInfo?.id })} 
                />

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F7FA' },
    header: {
        backgroundColor: COLORS.primary || '#4A90E2',
        paddingBottom: 30, paddingHorizontal: 20, paddingTop: 10,
        borderBottomLeftRadius: 30, borderBottomRightRadius: 30,
        position: 'relative', overflow: 'hidden', elevation: 5,
    },
    headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
    
    // ✅ สไตล์สำหรับปุ่มย้อนกลับ
    backButton: {
        marginRight: 15,
        padding: 5, // เพิ่มพื้นที่กดเล็กน้อย
    },

    welcomeText: { color: 'rgba(255,255,255,0.9)', fontSize: 14 },
    appTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
    profileButton: { backgroundColor: '#fff', padding: 10, borderRadius: 12 },
    headerCircle: { position: 'absolute', right: -30, top: -30, width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(255,255,255,0.1)' },
    
    contentContainer: { padding: 20 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 15, marginLeft: 5 },
    
    menuCard: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#fff', padding: 15, borderRadius: 15, marginBottom: 15,
        elevation: 3, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1
    },
    iconContainer: { width: 50, height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
    cardSubtitle: { fontSize: 12, color: '#666', marginTop: 2 },
});