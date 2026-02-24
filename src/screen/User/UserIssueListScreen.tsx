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

// --- ตัวเลือกเดือน ---
const MONTH_OPTIONS = [
    { label: 'ทุกเดือน', value: 'All' },
    { label: 'มกราคม', value: '0' }, { label: 'กุมภาพันธ์', value: '1' },
    { label: 'มีนาคม', value: '2' }, { label: 'เมษายน', value: '3' },
    { label: 'พฤษภาคม', value: '4' }, { label: 'มิถุนายน', value: '5' },
    { label: 'กรกฎาคม', value: '6' }, { label: 'สิงหาคม', value: '7' },
    { label: 'กันยายน', value: '8' }, { label: 'ตุลาคม', value: '9' },
    { label: 'พฤศจิกายน', value: '10' }, { label: 'ธันวาคม', value: '11' },
];

export default function UserIssueListScreen() {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { filterStatus = [], title = 'รายการแจ้งซ่อม' } = route.params || {};

    const userData = useSelector((state: RootState) => state.userAuthStore);
    const isAuthenticated = !!(userData && userData.id);

    const { data: issuesData, isLoading: loadingIssues, refetch } = useGetMyIssuesQuery(undefined, {
        skip: !isAuthenticated,
    });
    const { data: categoryData } = useGetIssueCategoriesQuery(undefined); 
    const [deleteIssue] = useDeleteIssueMutation();

    const [selectedStatus, setSelectedStatus] = useState<string>('All');
    const [selectedCategory, setSelectedCategory] = useState<string>('All');
    const [selectedMonth, setSelectedMonth] = useState<string>('All');
    const [selectedYear, setSelectedYear] = useState<string>('All');

    useFocusEffect(
        useCallback(() => {
            if (isAuthenticated) refetch();
        }, [isAuthenticated])
    );

    // ✅ สร้างปีอัตโนมัติ
    const yearOptions = useMemo(() => {
        const base = [{ label: 'ทุกปี', value: 'All' }];
        const currentYear = new Date().getFullYear();
        if (!issuesData?.result || issuesData.result.length === 0) {
            base.push({ label: (currentYear + 543).toString(), value: currentYear.toString() });
            return base;
        }
        const yearsInSystem = issuesData.result.map((item: any) => new Date(item.createdAt).getFullYear());
        const minYear = Math.min(...yearsInSystem);
        for (let y = currentYear; y >= minYear; y--) {
            base.push({ label: (y + 543).toString(), value: y.toString() });
        }
        return base;
    }, [issuesData]);

    const statusDropdownData = useMemo(() => {
        const baseOptions = [{ label: 'ทุกสถานะ', value: 'All' }];
        const specificOptions = filterStatus.map((s: string) => ({ label: s, value: s }));
        return [...baseOptions, ...specificOptions];
    }, [filterStatus]);

    const categoryDropdownData = useMemo(() => {
        const baseOptions = [{ label: 'ทุกหมวดหมู่', value: 'All' }];
        if (categoryData?.result) {
            const apiOptions = categoryData.result.map((c: any) => ({ label: c.categoryName, value: c.categoryName }));
            return [...baseOptions, ...apiOptions];
        }
        return baseOptions;
    }, [categoryData]);

    const filteredIssues = useMemo(() => {
        if (!issuesData?.result) return [];
        return issuesData.result.filter((item: any) => {
            const itemDate = new Date(item.createdAt);
            const matchesBaseScope = filterStatus.includes(item.status);
            const matchesUserStatus = selectedStatus === 'All' || item.status === selectedStatus;
            const matchesUserCategory = selectedCategory === 'All' || item.categoryName === selectedCategory;
            const matchesMonth = selectedMonth === 'All' || itemDate.getMonth().toString() === selectedMonth;
            const matchesYear = selectedYear === 'All' || itemDate.getFullYear().toString() === selectedYear;
            return matchesBaseScope && matchesUserStatus && matchesUserCategory && matchesMonth && matchesYear;
        });
    }, [issuesData, filterStatus, selectedStatus, selectedCategory, selectedMonth, selectedYear]);

    if (loadingIssues) return <ActivityIndicator size="large" style={{ marginTop: 50 }} />;

    return (
        <View style={styles.container}>
            <SafeAreaView edges={['top']} style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={24} color="#333" /></TouchableOpacity>
                <Text style={styles.headerTitle}>{title}</Text>
                <View style={{width: 24}} /> 
            </SafeAreaView>

            <View style={styles.filterSection}>
                <View style={styles.filterRow}>
                    {/* ✅ ระบุ Type (v: string) เพื่อแก้ Error */}
                    <DropdownItem label="เดือน" data={MONTH_OPTIONS} value={selectedMonth} onChange={(v: string) => setSelectedMonth(v)} icon="calendar-today" />
                    <DropdownItem label="ปี พ.ศ." data={yearOptions} value={selectedYear} onChange={(v: string) => setSelectedYear(v)} icon="event" />
                </View>
                <View style={[styles.filterRow, { marginTop: 10 }]}>
                    <DropdownItem label="สถานะ" data={statusDropdownData} value={selectedStatus} onChange={(v: string) => setSelectedStatus(v)} icon="filter-list" />
                    <DropdownItem label="หมวดหมู่" data={categoryDropdownData} value={selectedCategory} onChange={(v: string) => setSelectedCategory(v)} icon="category" />
                </View>
            </View>

            <FlatList
                data={filteredIssues}
                keyExtractor={(item: any) => item.id.toString()}
                renderItem={({ item }) => (
                    <IssueCard 
                        item={item} 
                        onPress={() => navigation.navigate('IssueDetailScreen', { id: item.id })} 
                        onEdit={() => navigation.navigate('IssueCreateScreen', { issueId: item.id })}
                        onDelete={() => {}}
                    />
                )}
                contentContainerStyle={{ padding: 20, paddingTop: 10 }}
            />
        </View>
    );
}

const DropdownItem = ({ label, data, value, onChange, icon }: any) => (
    <View style={{ flex: 1, marginHorizontal: 4 }}>
        <Text style={styles.label}>{label}</Text>
        <Dropdown
            style={styles.dropdown}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            data={data}
            maxHeight={300}
            labelField="label"
            valueField="value"
            value={value}
            // ✅ แก้ไขตรงนี้เพื่อความปลอดภัย
            onChange={(item) => onChange(item.value)}
            renderLeftIcon={() => <MaterialIcons style={styles.icon} color="gray" name={icon} size={16} />}
        />
    </View>
);

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f7fa' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15, backgroundColor: '#fff', elevation: 2 },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
    filterSection: { padding: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
    filterRow: { flexDirection: 'row', justifyContent: 'space-between' },
    label: { fontSize: 11, color: '#666', marginBottom: 4, fontWeight: 'bold' },
    dropdown: { height: 40, borderColor: '#e0e0e0', borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, backgroundColor: '#fafafa' },
    icon: { marginRight: 5 },
    placeholderStyle: { fontSize: 12, color: '#999' },
    selectedTextStyle: { fontSize: 12, color: '#333' },
});