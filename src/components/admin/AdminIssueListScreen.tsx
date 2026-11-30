import React, { useState, useMemo } from 'react';
import { 
  View, Text, FlatList, TouchableOpacity, 
  ActivityIndicator, StyleSheet, TextInput, StatusBar 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Dropdown } from 'react-native-element-dropdown';

// ✅ API Hooks
import { useGetAllIssuesQuery } from '../../redux/apis/issueApi'; 
import { useGetIssueCategoriesQuery } from '../../redux/apis/issueCategoryApi'; 
import { useGetRatingsByIssueIdQuery } from '../../redux/apis/ratingApi';
import { SafeAreaView } from 'react-native-safe-area-context';

// --- รายการเดือนสำหรับ Dropdown ---
const MONTH_OPTIONS = [
  { label: 'ทุกเดือน', value: 'All' },
  { label: 'มกราคม', value: '0' }, { label: 'กุมภาพันธ์', value: '1' },
  { label: 'มีนาคม', value: '2' }, { label: 'เมษายน', value: '3' },
  { label: 'พฤษภาคม', value: '4' }, { label: 'มิถุนายน', value: '5' },
  { label: 'กรกฎาคม', value: '6' }, { label: 'สิงหาคม', value: '7' },
  { label: 'กันยายน', value: '8' }, { label: 'ตุลาคม', value: '9' },
  { label: 'พฤศจิกายน', value: '10' }, { label: 'ธันวาคม', value: '11' },
];

// --- Component Badge สำหรับเช็คสถานะการประเมิน ---
const RatingStatusBadge = ({ issueId }: { issueId: number }) => {
    const { data: ratingData, isLoading } = useGetRatingsByIssueIdQuery(issueId);
    if (isLoading) return null;
    const isRated = ratingData && ratingData.length > 0;
    return (
        <View style={[badgeStyles.ratingBadge, { backgroundColor: isRated ? '#E8F5E9' : '#FFF3E0' }]}>
            <Ionicons name={isRated ? "star" : "star-outline"} size={10} color={isRated ? "#4CAF50" : "#FF9800"} />
            <Text style={[badgeStyles.ratingBadgeText, { color: isRated ? "#2E7D32" : "#E65100" }]}>
                {isRated ? "ประเมินแล้ว" : "รอประเมิน"}
            </Text>
        </View>
    );
};

export default function AdminIssueListScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { filterStatus = ['All'], title = 'จัดการรายการแจ้งซ่อม' } = route.params || {};

  // --- API HOOKS ---
  const { data: issuesData, isLoading: isLoadingIssues, refetch, isFetching } = useGetAllIssuesQuery(undefined);
  const { data: catData } = useGetIssueCategoriesQuery(undefined); 

  // --- FILTER STATES ---
  const [selectedMonth, setSelectedMonth] = useState<string>('All');
  const [selectedYear, setSelectedYear] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchText, setSearchText] = useState<string>('');

  // ✅ 1. สร้างรายการปีแบบอัตโนมัติ (Auto Years) และแก้ Error Type number/string
  const yearOptions = useMemo(() => {
    const base: { label: string; value: string }[] = [{ label: 'ทุกปี', value: 'All' }];
    const currentYear = new Date().getFullYear();
    
    if (!issuesData?.result || issuesData.result.length === 0) {
      base.push({ label: (currentYear + 543).toString(), value: currentYear.toString() });
      return base;
    }

    const yearsInSystem = issuesData.result.map((item: any) => new Date(item.createdAt).getFullYear());
    const minYear = Math.min(...yearsInSystem);
    
    for (let y = currentYear; y >= minYear; y--) {
      base.push({ label: (y + 543).toString(), value: y.toString() }); // ✅ แปลงเป็น string ทั้งหมด
    }
    return base;
  }, [issuesData]);

  // ✅ 2. สร้างรายการประเภทปัญหาจาก API
  const categoryOptions = useMemo(() => {
    const base: { label: string; value: string }[] = [{ label: 'ทุกประเภทปัญหา', value: 'All' }];
    if (catData?.result) {
      catData.result.forEach((c: any) => base.push({ label: c.categoryName, value: c.categoryName }));
    }
    return base;
  }, [catData]);

  // ✅ 3. Logic การกรองข้อมูลแบบสมบูรณ์
  const filteredIssues = useMemo(() => {
    if (!issuesData?.result) return [];
    return issuesData.result.filter((item: any) => {
        const itemDate = new Date(item.createdAt);
        
        const matchesMonth = selectedMonth === 'All' || itemDate.getMonth().toString() === selectedMonth;
        const matchesYear = selectedYear === 'All' || itemDate.getFullYear().toString() === selectedYear;
        const matchesCategory = selectedCategory === 'All' || item.categoryName === selectedCategory;
        const matchesStatus = filterStatus.includes('All') || filterStatus.includes(item.status);
        const matchesSearch = item.title?.toLowerCase().includes(searchText.toLowerCase()) || 
                            item.assignedToName?.toLowerCase().includes(searchText.toLowerCase());

        return matchesMonth && matchesYear && matchesCategory && matchesStatus && matchesSearch;
    });
  }, [issuesData, selectedMonth, selectedYear, selectedCategory, filterStatus, searchText]);

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
            <Text style={styles.dateText}>📅 {new Date(item.createdAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: item.status === 'Completed' ? '#4caf50' : '#2196f3' }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      
      <Text style={styles.subText}>📂 {item.categoryName} | 📍 {item.locationName}</Text>
      
      <View style={styles.footerRow}>
        <View style={styles.assigneeBox}>
            <Ionicons name="person-circle" size={16} color="#7E57C2" />
            <Text style={styles.assigneeText}>{item.assignedToName || "ยังไม่ระบุช่าง"}</Text>
        </View>
        {item.status === 'Completed' && <RatingStatusBadge issueId={item.id} />}
      </View>

      <TouchableOpacity 
        style={styles.manageBtn} 
        onPress={() => navigation.navigate('AdminIssueDetailScreen', { id: item.id })}
      >
          <Text style={styles.manageBtnText}>จัดการใบงาน</Text>
          <Ionicons name="settings-outline" size={14} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{title}</Text>
          <TouchableOpacity onPress={refetch} disabled={isFetching}>
            <Ionicons name="reload" size={20} color={isFetching ? "#ccc" : "#7E57C2"} />
          </TouchableOpacity>
      </View>

      <View style={styles.filterPanel}>
        <View style={styles.dropdownRow}>
            <Dropdown 
                style={[styles.dropdown, { flex: 1.5 }]} 
                data={categoryOptions} labelField="label" valueField="value" 
                placeholder="หมวดหมู่" value={selectedCategory} 
                onChange={item => setSelectedCategory(item.value)} 
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
            />
            <Dropdown 
                style={[styles.dropdown, { flex: 1 }]} 
                data={MONTH_OPTIONS} labelField="label" valueField="value" 
                placeholder="เดือน" value={selectedMonth} 
                onChange={item => setSelectedMonth(item.value)}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
            />
            <Dropdown 
                style={[styles.dropdown, { flex: 1 }]} 
                data={yearOptions} labelField="label" valueField="value" 
                placeholder="ปี" value={selectedYear} 
                onChange={item => setSelectedYear(item.value)}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
            />
        </View>
        
        <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color="#999" />
            <TextInput 
                style={styles.searchInput} 
                placeholder="ค้นหาชื่อเรื่อง หรือชื่อช่าง..." 
                value={searchText} 
                onChangeText={setSearchText}
            />
            {searchText !== '' && (
                <TouchableOpacity onPress={() => setSearchText('')}>
                    <Ionicons name="close-circle" size={18} color="#ccc" />
                </TouchableOpacity>
            )}
        </View>
      </View>

      {isLoadingIssues ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#7E57C2" /></View>
      ) : (
        <FlatList
          data={filteredIssues}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          refreshing={isFetching}
          onRefresh={refetch}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
                <Ionicons name="document-text-outline" size={50} color="#ccc" />
                <Text style={styles.emptyText}>ไม่พบรายการที่ตรงกับเงื่อนไข</Text>
            </View>
          }
          contentContainerStyle={{ padding: 15, paddingBottom: 30 }}
        />
      )}
    </View>
    </SafeAreaView>
  );
}

const badgeStyles = StyleSheet.create({
    ratingBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 5 },
    ratingBadgeText: { fontSize: 10, fontWeight: 'bold', marginLeft: 3 }
});

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FB' },
    header: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 15, paddingHorizontal: 20, backgroundColor: '#fff', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#eee' },
    headerTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
    filterPanel: { padding: 15, backgroundColor: '#fff', elevation: 2 },
    dropdownRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
    dropdown: { height: 38, borderColor: '#e0e0e0', borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, backgroundColor: '#fff' },
    placeholderStyle: { fontSize: 11, color: '#999' },
    selectedTextStyle: { fontSize: 11, color: '#333' },
    searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F3F6', borderRadius: 10, paddingHorizontal: 12, height: 42 },
    searchInput: { flex: 1, marginLeft: 10, fontSize: 14, color: '#333' },
    card: { backgroundColor: '#fff', padding: 16, borderRadius: 16, marginBottom: 15, elevation: 3 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#2C3E50', marginBottom: 2 },
    dateText: { fontSize: 10, color: '#95A5A6' },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
    statusText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
    subText: { fontSize: 12, color: '#7F8C8D', marginVertical: 10 },
    footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 5 },
    assigneeBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8F4FF', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    assigneeText: { fontSize: 11, color: '#7E57C2', fontWeight: '600', marginLeft: 4 },
    manageBtn: { backgroundColor: '#7E57C2', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 12, borderRadius: 12, marginTop: 15 },
    manageBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 13, marginRight: 8 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyContainer: { alignItems: 'center', marginTop: 60 },
    emptyText: { textAlign: 'center', marginTop: 10, color: '#999', fontSize: 14 }
});