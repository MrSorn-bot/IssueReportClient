import React from 'react';
import { 
    View, Text, TouchableOpacity, StyleSheet, 
    StatusBar, ScrollView 
} from 'react-native';
import { MaterialIcons, Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../common';
import { RootState } from '../../redux/store';

export default function EngineerDashboardScreen() {
    const navigation = useNavigation<any>();
    const userInfo = useSelector((state: RootState) => state.userAuthStore);

    // Component: การ์ดเมนูสไตล์เดียวกับในรูป (มีแถบสีด้านซ้าย)
    const MenuCard = ({ title, subtitle, icon, color, onPress }: any) => (
        <TouchableOpacity 
            style={[styles.menuCard, { borderLeftColor: color }]} 
            onPress={onPress}
            activeOpacity={0.9}
        >
            {/* กล่องไอคอนสีจาง */}
            <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
                {icon}
            </View>
            
            {/* ข้อความ */}
            <View style={{flex: 1, marginLeft: 15}}>
                <Text style={styles.cardTitle}>{title}</Text>
                <Text style={styles.cardSubtitle}>{subtitle}</Text>
            </View>
            
            {/* ลูกศรขวา */}
            <Ionicons name="chevron-forward" size={24} color="#ccc" />
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* ใช้สี Header เป็นสีเข้มตามธีม */}
            <StatusBar barStyle="light-content" backgroundColor="#264653" />
            
            {/* --- Header --- */}
            <View style={styles.header}>
                <SafeAreaView edges={['top', 'left', 'right']}>
                    <View style={styles.headerContent}>
                        <View style={{flexDirection: 'row', alignItems: 'center'}}>
                            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                                <Ionicons name="arrow-back" size={24} color="#fff" />
                            </TouchableOpacity>
                            <View>
                                <Text style={styles.welcomeText}>สวัสดี, {userInfo?.firstName || 'Engineer'}</Text>
                                <Text style={styles.appTitle}>ระบบแจ้งซ่อม (ช่าง)</Text>
                            </View>
                        </View>
                        <TouchableOpacity style={styles.profileButton} onPress={() => navigation.navigate('TechnicianUpsertScreen', { id: userInfo?.id })}>
                            <FontAwesome5 name="user-alt" size={20} color="#264653" />
                        </TouchableOpacity>
                    </View>
                </SafeAreaView>
                {/* วงกลมตกแต่ง */}
                <View style={styles.headerCircle} />
            </View>

            {/* --- Content --- */}
            <ScrollView contentContainerStyle={styles.contentContainer}>
                
                <Text style={styles.sectionTitle}>เมนูการจัดการ</Text>

                {/* 1. จัดการงานของฉัน (สีฟ้า) */}
                <MenuCard 
                    title="จัดการงานของฉัน" 
                    subtitle="ดูรายการงานที่ได้รับมอบหมาย, อัปเดตสถานะ"
                    color="#2196F3"
                    icon={<MaterialIcons name="assignment-ind" size={28} color="#2196F3" />}
                    onPress={() => navigation.navigate('EngineerMyJobsScreen', { viewMode: 'Active', title: 'งานของฉัน' })} 
                />

                {/* 2. ประวัติงานทั้งหมด (สีเขียว) */}
                <MenuCard 
                    title="ประวัติงานทั้งหมด" 
                    subtitle="ดูงานที่ทำเสร็จแล้วย้อนหลัง"
                    color="#4CAF50"
                    icon={<MaterialIcons name="history" size={28} color="#4CAF50" />}
                    onPress={() => navigation.navigate('EngineerMyJobsScreen', { viewMode: 'Completed', title: 'ประวัติงานเสร็จสิ้น' })} 
                />

                {/* 3. งานที่ถูกยกเลิก (สีแดง) */}
                <MenuCard 
                    title="งานที่ถูกยกเลิก" 
                    subtitle="รายการที่ถูกยกเลิกหรือปฏิเสธ"
                    color="#F44336"
                    icon={<MaterialIcons name="cancel" size={28} color="#F44336" />}
                    onPress={() => navigation.navigate('EngineerMyJobsScreen', { viewMode: 'Cancelled', title: 'งานที่ถูกยกเลิก' })} 
                />

                {/* 4. ข้อมูลส่วนตัว (สีม่วง) */}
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
    
    // Header Style (ปรับสีให้เข้มขึ้นเหมือนในรูปตัวอย่าง)
    header: {
        backgroundColor: '#264653', // สีเขียวเข้ม/Teal ตามรูป
        paddingBottom: 30, paddingHorizontal: 20, paddingTop: 10,
        borderBottomLeftRadius: 30, borderBottomRightRadius: 30,
        position: 'relative', overflow: 'hidden', elevation: 5,
    },
    headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
    backButton: { marginRight: 15, padding: 5 },
    welcomeText: { color: 'rgba(255,255,255,0.9)', fontSize: 14 },
    appTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
    profileButton: { backgroundColor: '#fff', padding: 10, borderRadius: 12 },
    headerCircle: { position: 'absolute', right: -30, top: -30, width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(255,255,255,0.1)' },
    
    contentContainer: { padding: 20 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 15, marginLeft: 5 },
    
    // Menu Card Style (ตามรูปเป๊ะๆ)
    menuCard: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#fff', 
        padding: 15, 
        borderRadius: 15, 
        marginBottom: 15,
        borderLeftWidth: 6, // แถบสีด้านซ้ายหนาหน่อย
        // Shadow
        shadowColor: "#000", 
        shadowOffset: { width: 0, height: 2 }, 
        shadowOpacity: 0.1, 
        shadowRadius: 4,
        elevation: 3
    },
    iconContainer: { 
        width: 50, height: 50, borderRadius: 12, 
        justifyContent: 'center', alignItems: 'center' 
    },
    cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
    cardSubtitle: { fontSize: 12, color: '#666', marginTop: 2 },
});