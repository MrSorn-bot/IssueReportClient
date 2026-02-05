import React, { useCallback, useState, useMemo } from 'react';
import { 
    View, Text, FlatList, StyleSheet, ActivityIndicator, Alert, TouchableOpacity 
} from 'react-native';
import { useRoute, useNavigation, useFocusEffect } from '@react-navigation/native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';
import { Dropdown } from 'react-native-element-dropdown'; 
import { SafeAreaView } from 'react-native-safe-area-context';

import { RootState } from '../../redux/store';
import { useGetMyIssuesQuery, useDeleteIssueMutation } from '../../redux/apis/issueApi';
import { useGetIssueCategoriesQuery } from '../../redux/apis/issueCategoryApi'; 
import IssueCard from '../../components/issue/IssueCard';
import { COLORS } from '../../common'; 

export default function UserIssueListScreen() {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    
    const { filterStatus = [], title = 'รายการแจ้งซ่อม' } = route.params || {};

    const userData = useSelector((state: RootState) => state.userAuthStore);
    const isAuthenticated = !!(userData && userData.id);

    // --- API Calls ---
    const { data: issuesData, isLoading: loadingIssues, refetch } = useGetMyIssuesQuery(undefined, {
        skip: !isAuthenticated,
    });
    const { data: categoryData } = useGetIssueCategoriesQuery(undefined); 
    const [deleteIssue] = useDeleteIssueMutation();

    // --- State ---
    const [selectedStatus, setSelectedStatus] = useState<string>('All');
    const [selectedCategory, setSelectedCategory] = useState<string>('All');
    const [isFocus, setIsFocus] = useState<string | null>(null); 

    useFocusEffect(
        useCallback(() => {
            if (isAuthenticated) refetch();
        }, [isAuthenticated])
    );

    // --- Dropdown Data ---
    
    const statusDropdownData = useMemo(() => {
        const baseOptions = [{ label: 'ทุกสถานะ', value: 'All' }];
        const specificOptions = filterStatus.map((s: string) => ({ label: s, value: s }));
        return [...baseOptions, ...specificOptions];
    }, [filterStatus]);

    // ✅ แก้ไขตรงนี้: เปลี่ยนจาก c.name เป็น c.categoryName
    const categoryDropdownData = useMemo(() => {
        const baseOptions = [{ label: 'ทุกหมวดหมู่', value: 'All' }];
        if (categoryData?.result) {
            const apiOptions = categoryData.result.map((c: any) => ({ 
                label: c.categoryName, // 👈 ใช้ categoryName ตาม Backend DTO
                value: c.categoryName  
            }));
            return [...baseOptions, ...apiOptions];
        }
        return baseOptions;
    }, [categoryData]);

    // --- Filtering Logic ---
    const filteredIssues = useMemo(() => {
        if (!issuesData?.result) return [];

        return issuesData.result.filter((item: any) => {
            // 1. Base Filter (จากหน้า Home)
            const matchesBaseScope = filterStatus.includes(item.status);

            // 2. Status Dropdown
            const matchesUserStatus = selectedStatus === 'All' || item.status === selectedStatus;

            // 3. Category Dropdown
            // เทียบ item.categoryName (จาก Issue API) กับ selectedCategory
            const matchesUserCategory = selectedCategory === 'All' || item.categoryName === selectedCategory;

            return matchesBaseScope && matchesUserStatus && matchesUserCategory;
        });
    }, [issuesData, filterStatus, selectedStatus, selectedCategory]);

    // --- Handlers ---
    const handleDeletePress = (id: number) => {
        Alert.alert('ยืนยันการลบ', 'คุณแน่ใจหรือไม่ที่จะลบรายการนี้?', [
            { text: 'ยกเลิก', style: 'cancel' },
            { text: 'ลบ', style: 'destructive', onPress: async () => {
                try { await deleteIssue(id).unwrap(); } catch (error) { Alert.alert('Error', 'ไม่สามารถลบรายการได้'); }
            }}
        ]);
    };

    if (loadingIssues) return <ActivityIndicator size="large" style={{ marginTop: 50 }} />;

    return (
        <View style={styles.container}>
            {/* Header */}
            <SafeAreaView edges={['top']} style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{title}</Text>
                <View style={{width: 24}} /> 
            </SafeAreaView>

            {/* Filter Section */}
            <View style={styles.filterContainer}>
                
                {/* Status Dropdown */}
                <View style={{flex: 1, marginRight: 8}}>
                    <Text style={styles.label}>สถานะ</Text>
                    <Dropdown
                        style={[styles.dropdown, isFocus === 'status' && { borderColor: '#007AFF' }]}
                        placeholderStyle={styles.placeholderStyle}
                        selectedTextStyle={styles.selectedTextStyle}
                        data={statusDropdownData}
                        maxHeight={300}
                        labelField="label"
                        valueField="value"
                        placeholder="เลือกสถานะ"
                        value={selectedStatus}
                        onFocus={() => setIsFocus('status')}
                        onBlur={() => setIsFocus(null)}
                        onChange={item => {
                            setSelectedStatus(item.value);
                            setIsFocus(null);
                        }}
                        renderLeftIcon={() => (
                            <MaterialIcons style={styles.icon} color={isFocus === 'status' ? '#007AFF' : 'gray'} name="filter-list" size={20} />
                        )}
                    />
                </View>

                {/* Category Dropdown */}
                <View style={{flex: 1, marginLeft: 8}}>
                    <Text style={styles.label}>หมวดหมู่</Text>
                    <Dropdown
                        style={[styles.dropdown, isFocus === 'category' && { borderColor: '#007AFF' }]}
                        placeholderStyle={styles.placeholderStyle}
                        selectedTextStyle={styles.selectedTextStyle}
                        data={categoryDropdownData}
                        maxHeight={300}
                        labelField="label"
                        valueField="value"
                        placeholder="เลือกหมวดหมู่"
                        value={selectedCategory}
                        onFocus={() => setIsFocus('category')}
                        onBlur={() => setIsFocus(null)}
                        onChange={item => {
                            setSelectedCategory(item.value);
                            setIsFocus(null);
                        }}
                        renderLeftIcon={() => (
                            <MaterialIcons style={styles.icon} color={isFocus === 'category' ? '#007AFF' : 'gray'} name="category" size={20} />
                        )}
                    />
                </View>

            </View>

            {/* List */}
            <FlatList
                data={filteredIssues}
                keyExtractor={(item: any) => item.id.toString()}
                renderItem={({ item }) => (
                    <IssueCard 
                        item={item} 
                        onPress={() => navigation.navigate('IssueDetailScreen', { id: item.id })} 
                        onEdit={() => navigation.navigate('IssueCreateScreen', { issueId: item.id })}
                        onDelete={() => handleDeletePress(item.id)}
                    />
                )}
                contentContainerStyle={{ padding: 20, paddingTop: 10 }}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="folder-open-outline" size={60} color="#ccc" />
                        <Text style={styles.emptyText}>ไม่พบรายการที่ค้นหา</Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f7fa' },
    header: { 
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', 
        paddingHorizontal: 20, paddingVertical: 15, backgroundColor: '#fff', elevation: 2, zIndex: 1 
    },
    backBtn: { padding: 5 },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
    
    filterContainer: {
        flexDirection: 'row',
        padding: 15,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#eee'
    },
    label: { fontSize: 12, color: '#666', marginBottom: 5, fontWeight: 'bold' },
    dropdown: {
        height: 45,
        borderColor: '#ccc',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 8,
        backgroundColor: '#fff'
    },
    icon: { marginRight: 5 },
    placeholderStyle: { fontSize: 14, color: '#999' },
    selectedTextStyle: { fontSize: 14, color: '#333' },

    emptyContainer: { alignItems: 'center', marginTop: 80 },
    emptyText: { color: '#888', marginTop: 10, fontSize: 16 },
});