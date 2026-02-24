import React, { useState, useMemo } from 'react';
import { 
    View, Text, FlatList, TouchableOpacity, StyleSheet, 
    Alert, ActivityIndicator, Modal, ScrollView, TextInput 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AntDesign, Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../../common'; 
import { useGetUsersQuery, useDeleteUserMutation } from '../../redux/apis/userApi';
import { SD_Roles } from '../../common/SD';

export default function UserListScreen() {
    const navigation = useNavigation<any>();
    
    // ✅ แก้ไข Error: เปลี่ยนจาก useGetUsersQuery(null) เป็น undefined หรือไม่ใส่ค่าเลย
    const { data: userData, isLoading, refetch, isFetching } = useGetUsersQuery(undefined);
    const [deleteUser] = useDeleteUserMutation();

    // --- State ---
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [searchText, setSearchText] = useState('');
    const [selectedRole, setSelectedRole] = useState('All'); // 'All', 'Admin', 'Engineer', 'User'

    // --- Filter Logic (ใช้ useMemo เพื่อประสิทธิภาพ) ---
    const filteredUsers = useMemo(() => {
        if (!userData?.result) return [];
        
        return userData.result.filter((user: any) => {
            const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
            const email = user.email?.toLowerCase() || "";
            const searchMatch = fullName.includes(searchText.toLowerCase()) || email.includes(searchText.toLowerCase());
            
            const roleMatch = selectedRole === 'All' || user.role?.toLowerCase() === selectedRole.toLowerCase();
            
            return searchMatch && roleMatch;
        });
    }, [userData, searchText, selectedRole]);

    // --- Handlers ---
    const handleViewDetail = (user: any) => {
        setSelectedUser(user);
        setModalVisible(true);
    };

    const handleDelete = (userId: string, userName: string) => {
        Alert.alert(
            "ยืนยันการลบ",
            `คุณแน่ใจหรือไม่ที่จะลบผู้ใช้ ${userName}?`,
            [
                { text: "ยกเลิก", style: "cancel" },
                { 
                    text: "ลบ", 
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await deleteUser(userId).unwrap();
                            Alert.alert("สำเร็จ", "ลบผู้ใช้งานเรียบร้อยแล้ว");
                        } catch (error) {
                            Alert.alert("ผิดพลาด", "ไม่สามารถลบผู้ใช้งานได้");
                        }
                    }
                }
            ]
        );
    };

    const getRoleBadgeColor = (role: string) => {
        switch (role?.toLowerCase()) {
            case SD_Roles.ADMIN.toLowerCase(): return '#F44336'; 
            case SD_Roles.ENGINEER.toLowerCase(): return '#2196F3'; 
            default: return '#4CAF50'; 
        }
    };

    const renderItem = ({ item }: any) => (
        <TouchableOpacity style={styles.card} activeOpacity={0.9} onPress={() => handleViewDetail(item)}>
            <View style={styles.cardContent}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{item.firstName ? item.firstName[0].toUpperCase() : 'U'}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 15 }}>
                    <Text style={styles.name} numberOfLines={1}>{item.firstName} {item.lastName}</Text>
                    <Text style={styles.email} numberOfLines={1}>{item.email}</Text>
                    <View style={[styles.roleBadge, { backgroundColor: getRoleBadgeColor(item.role) }]}>
                        <Text style={styles.roleText}>{item.role}</Text>
                    </View>
                </View>
                <View style={styles.actionRow}>
                    <TouchableOpacity onPress={() => navigation.navigate("UserCreateUpdateScreen", { userId: item.id })} style={styles.iconBtn}>
                        <AntDesign name="edit" size={20} color="#FFA000" />
                    </TouchableOpacity>
                    {/* <TouchableOpacity onPress={() => handleDelete(item.id, item.firstName)}>
                        <Ionicons name="trash-outline" size={20} color="#FF5252" />
                    </TouchableOpacity> */}
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* --- 🔍 Search & Filter Section (แทนที่ Header เดิม) --- */}
            <View style={styles.searchHeader}>
                <View style={styles.searchBarRow}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <AntDesign name="arrow-left" size={24} color="#333" />
                    </TouchableOpacity>
                    <View style={styles.searchBox}>
                        <Feather name="search" size={18} color="#999" style={{ marginRight: 8 }} />
                        <TextInput 
                            style={styles.input}
                            placeholder="ค้นหาชื่อ หรือ อีเมล..."
                            value={searchText}
                            onChangeText={setSearchText}
                        />
                        {searchText.length > 0 && (
                            <TouchableOpacity onPress={() => setSearchText('')}>
                                <AntDesign name="database" size={16} color="#ccc" />
                            </TouchableOpacity>
                        )}
                    </View>
                    <TouchableOpacity 
                        style={styles.addBtn}
                        onPress={() => navigation.navigate("UserCreateUpdateScreen", {})}
                    >
                        <AntDesign name="plus" size={24} color="#fff" />
                    </TouchableOpacity>
                </View>

                {/* Role Filter Chips */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
                    {['All', 'Admin', 'Engineer', 'User'].map((role) => (
                        <TouchableOpacity 
                            key={role}
                            style={[
                                styles.filterChip, 
                                selectedRole === role && styles.filterChipActive
                            ]}
                            onPress={() => setSelectedRole(role)}
                        >
                            <Text style={[
                                styles.filterChipText,
                                selectedRole === role && styles.filterChipTextActive
                            ]}>
                                {role === 'All' ? 'ทั้งหมด' : role}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* --- Content List --- */}
            {isLoading ? (
                <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />
            ) : (
                <FlatList
                    data={filteredUsers}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    onRefresh={refetch}
                    refreshing={isFetching}
                    contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
                    ListHeaderComponent={<Text style={styles.resultCount}>พบผู้ใช้งาน {filteredUsers.length} รายการ</Text>}
                    ListEmptyComponent={
                        <View style={styles.emptyView}>
                            <MaterialCommunityIcons name="account-search-outline" size={80} color="#ddd" />
                            <Text style={{ color: '#888', marginTop: 10 }}>ไม่พบรายชื่อผู้ใช้งานที่ค้นหา</Text>
                        </View>
                    }
                />
            )}

            {/* --- Modal Details --- */}
            <Modal animationType="slide" transparent={true} visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>ข้อมูลผู้ใช้งาน</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}><AntDesign name="close" size={24} color="#333" /></TouchableOpacity>
                        </View>
                        <ScrollView style={styles.modalBody}>
                            {selectedUser && (
                                <>
                                    <View style={styles.infoRow}><Text style={styles.infoLabel}>User ID:</Text><Text style={styles.infoValue} selectable>{selectedUser.id}</Text></View>
                                    <View style={styles.divider} />
                                    <View style={styles.infoRow}><Text style={styles.infoLabel}>ชื่อ-นามสกุล:</Text><Text style={styles.infoValue}>{selectedUser.firstName} {selectedUser.lastName}</Text></View>
                                    <View style={styles.infoRow}><Text style={styles.infoLabel}>อีเมล:</Text><Text style={styles.infoValue}>{selectedUser.email}</Text></View>
                                    <View style={styles.infoRow}>
                                        <Text style={styles.infoLabel}>สถานะ (Role):</Text>
                                        <View style={[styles.roleBadge, { marginTop: 0, backgroundColor: getRoleBadgeColor(selectedUser.role) }]}><Text style={styles.roleText}>{selectedUser.role}</Text></View>
                                    </View>
                                </>
                            )}
                        </ScrollView>
                        <View style={styles.modalFooter}><TouchableOpacity style={styles.closeBtn} onPress={() => setModalVisible(false)}><Text style={styles.closeBtnText}>ปิด</Text></TouchableOpacity></View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f9fa' },
    searchHeader: {
        backgroundColor: '#fff', paddingHorizontal: 15, paddingVertical: 15,
        borderBottomWidth: 1, borderBottomColor: '#eee', elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4
    },
    searchBarRow: { flexDirection: 'row', alignItems: 'center' },
    backBtn: { marginRight: 10 },
    searchBox: {
        flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#f1f3f4',
        paddingHorizontal: 12, borderRadius: 12, height: 45
    },
    input: { flex: 1, fontSize: 15, color: '#333' },
    addBtn: {
        marginLeft: 10, backgroundColor: COLORS.primary || '#6200ee',
        width: 45, height: 45, borderRadius: 12, justifyContent: 'center', alignItems: 'center'
    },
    filterScroll: { marginTop: 15 },
    filterChip: {
        paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#eee',
        marginRight: 8, borderWidth: 1, borderColor: '#ddd'
    },
    filterChipActive: { backgroundColor: COLORS.primary || '#6200ee', borderColor: COLORS.primary || '#6200ee' },
    filterChipText: { fontSize: 13, color: '#666', fontWeight: '600' },
    filterChipTextActive: { color: '#fff' },
    resultCount: { fontSize: 12, color: '#999', marginBottom: 10 },
    emptyView: { alignItems: 'center', marginTop: 80 },
    card: { 
        backgroundColor: '#fff', padding: 15, borderRadius: 15, marginBottom: 15,
        elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3
    },
    cardContent: { flexDirection: 'row', alignItems: 'center' },
    avatar: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#E8EAF6', alignItems: 'center', justifyContent: 'center' },
    avatarText: { fontSize: 18, fontWeight: 'bold', color: COLORS.primary || '#3F51B5' },
    name: { fontSize: 15, fontWeight: 'bold', color: '#333' },
    email: { fontSize: 12, color: '#888' },
    roleBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, marginTop: 5 },
    roleText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
    actionRow: { flexDirection: 'row', alignItems: 'center' },
    iconBtn: { padding: 8 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20 },
    modalContainer: { width: '100%', backgroundColor: '#fff', borderRadius: 20, maxHeight: '80%', overflow: 'hidden' },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#eee' },
    modalTitle: { fontSize: 18, fontWeight: 'bold' },
    modalBody: { padding: 20 },
    infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
    infoLabel: { fontSize: 14, color: '#666' },
    infoValue: { fontSize: 14, fontWeight: 'bold', color: '#333', textAlign: 'right', flex: 1, marginLeft: 10 },
    divider: { height: 1, backgroundColor: '#eee', marginVertical: 10 },
    modalFooter: { padding: 20, alignItems: 'center' },
    closeBtn: { backgroundColor: '#333', paddingVertical: 12, paddingHorizontal: 40, borderRadius: 12 },
    closeBtnText: { color: '#fff', fontWeight: 'bold' }
});