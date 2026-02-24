import React, { useCallback } from 'react';
import { 
  View, Text, TouchableOpacity, StyleSheet, ScrollView, StatusBar 
} from 'react-native';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootState } from '../../redux/store';
import { useGetMyIssuesQuery } from '../../redux/apis/issueApi';

export default function UserIssueHomeScreen({ navigation }: any) {
  
  const userData = useSelector((state: RootState) => state.userAuthStore);
  const isAuthenticated = !!(userData && userData.id); 

  // เรียก API เพื่อเอาตัวเลขมาโชว์ Badge (ถ้าต้องการ)
  const { data, refetch } = useGetMyIssuesQuery(undefined, { skip: !isAuthenticated });

  useFocusEffect(
    useCallback(() => {
      if (isAuthenticated) { refetch(); }
    }, [isAuthenticated])
  );

  // Helper สำหรับนับจำนวนงาน
  const countIssues = (statuses: string[]) => {
      return data?.result?.filter((item: any) => statuses.includes(item.status)).length || 0;
  };

  const handleCreatePress = () => navigation.navigate('IssueCreateScreen');
  
  // ฟังก์ชันไปหน้า List พร้อมส่ง filter
  const navigateToList = (title: string, statuses: string[]) => {
      navigation.navigate('UserIssueListScreen', { 
          title: title, 
          filterStatus: statuses 
      });
  };

  const MenuButton = ({ title, subTitle, icon, color, onPress, count }: any) => (
    <TouchableOpacity style={[styles.menuCard, { borderLeftColor: color }]} onPress={onPress}>
        <View style={[styles.iconBox, { backgroundColor: color + '20' }]}>
            {icon}
        </View>
        <View style={styles.textContainer}>
            <Text style={styles.menuTitle}>{title}</Text>
            <Text style={styles.menuSub}>{subTitle}</Text>
        </View>
        <View style={styles.rightContainer}>
            {count > 0 && (
                <View style={[styles.badge, { backgroundColor: color }]}>
                    <Text style={styles.badgeText}>{count}</Text>
                </View>
            )}
            <Ionicons name="chevron-forward" size={24} color="#ccc" />
        </View>
    </TouchableOpacity>
  );

  if (!isAuthenticated) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Ionicons name="lock-closed-outline" size={80} color="#ccc" />
        <Text style={styles.errorText}>กรุณาเข้าสู่ระบบ</Text>
        <TouchableOpacity style={styles.loginBtn} onPress={() => navigation.navigate('Login')}>
          <Text style={styles.loginBtnText}>เข้าสู่ระบบ</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <SafeAreaView style={{flex: 1}}>
        <ScrollView contentContainerStyle={{ padding: 20 }}>
            
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.greeting}>สวัสดีคูณ {userData?.firstName || 'ผู้ใช้งาน'}</Text>
                <Text style={styles.subGreeting}>ต้องการความช่วยเหลือด้านไหนครับ</Text>
            </View>

            {/* 1. ปุ่มแจ้งซ่อมใหม่ (เด่นที่สุด) */}
            <TouchableOpacity style={styles.createButton} onPress={handleCreatePress}>
                <View style={styles.createIconCircle}>
                    <Ionicons name="add" size={32} color="#fff" />
                </View>
                <View>
                    <Text style={styles.createBtnText}>แจ้งซ่อมใหม่</Text>
                    <Text style={styles.createBtnSubText}>แตะเพื่อสร้างรายการแจ้งซ่อม</Text>
                </View>
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>รายการของคุณ</Text>

            {/* 2. รายการแจ้งซ่อมทั้งหมด (Active) */}
            <MenuButton 
                title="กำลังดำเนินการ"
                subTitle="Pending, Assigned, InProgress"
                color="#FF9800"
                count={countIssues(['Pending', 'Assigned', 'InProgress'])}
                icon={<MaterialIcons name="pending-actions" size={28} color="#FF9800" />}
                onPress={() => navigateToList('กำลังดำเนินการ', ['Pending', 'Assigned', 'InProgress'])}
            />

            {/* 3. ประวัติ (History) */}
            <MenuButton 
                title="ประวัติการซ่อม"
                subTitle="Completed"
                color="#4CAF50"
                count={countIssues(['Completed'])}
                icon={<MaterialIcons name="history" size={28} color="#4CAF50" />}
                onPress={() => navigateToList('ประวัติการซ่อม', ['Completed'])}
            />

            {/* 4. ที่ถูกปฏิเสธ (Rejected) */}
            <MenuButton 
                title="ถูกปฏิเสธ / ยกเลิก"
                subTitle="Cancelled, Rejected"
                color="#F44336"
                count={countIssues(['Cancelled', 'Rejected'])}
                icon={<MaterialIcons name="cancel-presentation" size={28} color="#F44336" />}
                onPress={() => navigateToList('รายการที่ถูกยกเลิก', ['Cancelled', 'Rejected'])}
            />

        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  centerContent: { justifyContent: 'center', alignItems: 'center' },
  
  header: { marginBottom: 25 },
  greeting: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  subGreeting: { fontSize: 14, color: '#666', marginTop: 5 },

  // Create Button Style
  createButton: {
    backgroundColor: '#007AFF', borderRadius: 16, padding: 20,
    flexDirection: 'row', alignItems: 'center', marginBottom: 30,
    shadowColor: '#007AFF', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
  },
  createIconCircle: {
    width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.2)', 
    justifyContent: 'center', alignItems: 'center', marginRight: 15
  },
  createBtnText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  createBtnSubText: { color: 'rgba(255,255,255,0.9)', fontSize: 13 },

  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#444', marginBottom: 15, marginLeft: 5 },

  // Menu Card Style
  menuCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 15,
    borderLeftWidth: 5,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, elevation: 2
  },
  iconBox: { width: 50, height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  textContainer: { flex: 1, marginLeft: 15 },
  menuTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  menuSub: { fontSize: 12, color: '#888', marginTop: 2 },
  
  rightContainer: { flexDirection: 'row', alignItems: 'center' },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, marginRight: 10 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },

  // Auth Styles
  errorText: { fontSize: 16, color: '#666', marginVertical: 20 },
  loginBtn: { backgroundColor: '#007AFF', paddingHorizontal: 30, paddingVertical: 12, borderRadius: 25 },
  loginBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});