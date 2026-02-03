import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, Modal, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AntDesign, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../../common'; 
import { useGetUsersQuery, useDeleteUserMutation } from '../../redux/apis/userApi';
import { SD_Roles } from '../../common/SD';

export default function UserListScreen() {
    const navigation = useNavigation<any>();
    
    // API
    const { data: userData, isLoading } = useGetUsersQuery(null);
    const [deleteUser] = useDeleteUserMutation();

    // State สำหรับ Modal รายละเอียด
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedUser, setSelectedUser] = useState<any>(null);

    // ฟังก์ชันเปิดดูรายละเอียด
    const handleViewDetail = (user: any) => {
        setSelectedUser(user);
        setModalVisible(true);
    };

    // ฟังก์ชันลบ User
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
            case SD_Roles.ADMIN: return '#F44336'; 
            case SD_Roles.ENGINEER: return '#2196F3'; 
            default: return '#4CAF50'; 
        }
    };

    const renderItem = ({ item }: any) => (
        <TouchableOpacity 
            style={styles.card} 
            activeOpacity={0.9}
            onPress={() => handleViewDetail(item)} // กดที่การ์ดเพื่อดูรายละเอียด
        >
            <View style={styles.cardContent}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                        {item.firstName ? item.firstName[0].toUpperCase() : 'U'}
                    </Text>
                </View>

                <View style={{ flex: 1, marginLeft: 15 }}>
                    <Text style={styles.name}>{item.firstName} {item.lastName}</Text>
                    <Text style={styles.email} numberOfLines={1}>{item.email}</Text>
                    <View style={[styles.roleBadge, { backgroundColor: getRoleBadgeColor(item.role) }]}>
                        <Text style={styles.roleText}>{item.role}</Text>
                    </View>
                </View>

                {/* Action Buttons */}
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {/* ปุ่มดูรายละเอียด (ดวงตา) */}
                    <TouchableOpacity 
                        onPress={() => handleViewDetail(item)}
                        style={{ marginRight: 10 }}
                    >
                        <AntDesign name="eye" size={24} color="#666" />
                    </TouchableOpacity>

                    {/* ปุ่มแก้ไข */}
                    <TouchableOpacity 
                        onPress={() => navigation.navigate("UserCreateUpdateScreen", { userId: item.id })}
                        style={{ marginRight: 10 }}
                    >
                        <AntDesign name="edit" size={24} color="#FFA000" />
                    </TouchableOpacity>

                    {/* ปุ่มลบ */}
                    <TouchableOpacity onPress={() => handleDelete(item.id, item.firstName)}>
                        <Ionicons name="trash-outline" size={24} color="#FF5252" />
                    </TouchableOpacity>
                </View>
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
                <Text style={styles.headerTitle}>จัดการสมาชิก</Text>
                <TouchableOpacity onPress={() => navigation.navigate("UserCreateUpdateScreen", {})}>
                    <AntDesign name="pluscircle" size={26} color={COLORS.primary} />
                </TouchableOpacity>
            </View>

            {/* Content List */}
            {isLoading ? (
                <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />
            ) : (
                <FlatList
                    data={userData?.result || []}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={{ padding: 20 }}
                    ListEmptyComponent={
                        <View style={{ alignItems: 'center', marginTop: 50 }}>
                            <Text style={{ color: '#888' }}>ไม่พบรายชื่อผู้ใช้งาน</Text>
                        </View>
                    }
                />
            )}

            {/* ✅✅ MODAL: แสดงรายละเอียด User ✅✅ */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>ข้อมูลผู้ใช้งาน</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <AntDesign name="close" size={24} color="#333" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalBody}>
                            {selectedUser && (
                                <>
                                    <View style={styles.infoRow}>
                                        <Text style={styles.infoLabel}>User ID:</Text>
                                        <Text style={styles.infoValue} selectable>{selectedUser.id}</Text>
                                    </View>
                                    
                                    <View style={styles.divider} />

                                    <View style={styles.infoRow}>
                                        <Text style={styles.infoLabel}>ชื่อ-นามสกุล:</Text>
                                        <Text style={styles.infoValue}>{selectedUser.firstName} {selectedUser.lastName}</Text>
                                    </View>

                                    <View style={styles.infoRow}>
                                        <Text style={styles.infoLabel}>อีเมล:</Text>
                                        <Text style={styles.infoValue}>{selectedUser.email}</Text>
                                    </View>

                                    <View style={styles.infoRow}>
                                        <Text style={styles.infoLabel}>สถานะ (Role):</Text>
                                        <View style={[styles.roleBadge, { marginTop: 0, backgroundColor: getRoleBadgeColor(selectedUser.role) }]}>
                                            <Text style={styles.roleText}>{selectedUser.role}</Text>
                                        </View>
                                    </View>

                                    <View style={styles.divider} />

                                    {/* ส่วนแสดงข้อมูลความปลอดภัย */}
                                    <View style={styles.securityBox}>
                                        <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 5}}>
                                            <MaterialCommunityIcons name="shield-lock" size={20} color={COLORS.primary} />
                                            <Text style={{marginLeft: 5, fontWeight: 'bold', color: COLORS.primary}}>ความปลอดภัย</Text>
                                        </View>
                                        
                                        <View style={styles.infoRow}>
                                            <Text style={styles.infoLabel}>รหัสผ่าน:</Text>
                                            <Text style={[styles.infoValue, { color: '#888', fontStyle: 'italic' }]}>
                                                *********** (เข้ารหัสแล้ว)
                                            </Text>
                                        </View>
                                        <Text style={{fontSize: 12, color: '#999', marginTop: 5}}>
                                            * ไม่สามารถดูรหัสผ่านเดิมได้ หากลืมกรุณาทำการ Reset Password หรือแก้ไขข้อมูลเพื่อตั้งใหม่
                                        </Text>
                                    </View>
                                </>
                            )}
                        </ScrollView>

                        <View style={styles.modalFooter}>
                            <TouchableOpacity 
                                style={styles.closeBtn} 
                                onPress={() => setModalVisible(false)}
                            >
                                <Text style={styles.closeBtnText}>ปิด</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f9fa' },
    header: { 
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', 
        padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' 
    },
    headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
    
    card: { 
        backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 15,
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3
    },
    cardContent: { flexDirection: 'row', alignItems: 'center' },
    avatar: { 
        width: 50, height: 50, borderRadius: 25, backgroundColor: '#E0E0E0', 
        alignItems: 'center', justifyContent: 'center' 
    },
    avatarText: { fontSize: 20, fontWeight: 'bold', color: '#555' },
    name: { fontSize: 16, fontWeight: 'bold', color: '#333', maxWidth: 120 },
    email: { fontSize: 12, color: '#888', marginBottom: 5, maxWidth: 120 },
    
    roleBadge: { 
        alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 5 
    },
    roleText: { color: '#fff', fontSize: 10, fontWeight: 'bold', textTransform: 'capitalize' },

    // Modal Styles
    modalOverlay: {
        flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20
    },
    modalContainer: {
        width: '100%', backgroundColor: '#fff', borderRadius: 15, maxHeight: '80%', elevation: 5
    },
    modalHeader: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#eee'
    },
    modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
    modalBody: { padding: 20 },
    modalFooter: { padding: 15, borderTopWidth: 1, borderTopColor: '#eee', alignItems: 'center' },
    
    infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15, flexWrap: 'wrap' },
    infoLabel: { fontSize: 14, color: '#666', fontWeight: '500', width: '35%' },
    infoValue: { fontSize: 14, color: '#333', fontWeight: 'bold', width: '60%', textAlign: 'right' },
    divider: { height: 1, backgroundColor: '#eee', marginVertical: 10 },
    
    securityBox: {
        backgroundColor: '#f9f9f9', padding: 15, borderRadius: 10, borderWidth: 1, borderColor: '#eee', marginTop: 10
    },

    closeBtn: {
        backgroundColor: COLORS.primary || '#007AFF', paddingVertical: 12, paddingHorizontal: 30, borderRadius: 25
    },
    closeBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});