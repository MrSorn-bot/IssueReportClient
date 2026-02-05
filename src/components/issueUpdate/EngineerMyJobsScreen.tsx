import React, { useState, useMemo } from 'react';
import { 
  View, Text, FlatList, TouchableOpacity, 
  ActivityIndicator, ScrollView, StyleSheet, TextInput // ✅ เพิ่ม TextInput
} from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux'; 

// API & Styles
import { useGetAllIssuesQuery } from '../../redux/apis/issueApi'; 
import { useGetIssueCategoriesQuery } from '../../redux/apis/issueCategoryApi'; 
import { RootState } from '../../redux/store'; 
import { COLORS } from '../../common';

import styles from '../../screen/Issue/IssueScreen.style'; 

const STATUS_OPTIONS = ['Pending', 'Assigned', 'InProgress', 'Completed', 'Cancelled', 'Rejected'];

export default function EngineerMyJobsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  
  // 1. รับค่า filter เริ่มต้น
  const initialFilter = route.params?.filter || 'All';

  // 2. ดึง User ID ของช่าง
  const userInfo = useSelector((state: RootState) => state.userAuthStore);
  const myUserId = userInfo?.id || userInfo?.nameid;

  // --- API HOOKS ---
  const { data: issuesData, isLoading: isLoadingIssues, refetch, isFetching } = useGetAllIssuesQuery(undefined, {
      refetchOnMountOrArgChange: true 
  });
  const { data: catData } = useGetIssueCategoriesQuery(undefined); 

  // --- STATE ---
  const [filterStatus, setFilterStatus] = useState(initialFilter);
  const [filterCategory, setFilterCategory] = useState('All');
  const [searchText, setSearchText] = useState(''); // ✅ 1. เพิ่ม State สำหรับค้นหา

  // --- DATA PREPARATION ---
  const categoryOptions = useMemo(() => {
      if (!catData?.result) return ['All'];
      const cats = catData.result.map((c: any) => c.name);
      return ['All', ...cats]; 
  }, [catData]);

  // --- FILTER LOGIC ---
  const myIssues = useMemo(() => {
      if (!issuesData?.result || !myUserId) return [];
      
      // กรองเอาเฉพาะงานที่ assignedToId ตรงกับ ID ของฉัน
      return issuesData.result.filter((item: any) => {
          return item.assignedToId?.toString().toLowerCase() === myUserId.toString().toLowerCase();
      });
  }, [issuesData, myUserId]);

  const filteredIssues = useMemo(() => {
    return myIssues.filter((item: any) => {
        // 1. กรอง Status
        const matchStatus = filterStatus === 'All' || item.status === filterStatus;

        // 2. กรอง Category
        const matchCategory = filterCategory === 'All' || item.categoryName === filterCategory;

        // ✅ 3. กรอง Search Text (ค้นหาจาก Title)
        const matchSearch = item.title.toLowerCase().includes(searchText.toLowerCase());

        return matchStatus && matchCategory && matchSearch;
    });
  }, [myIssues, filterStatus, filterCategory, searchText]); // ✅ อย่าลืมใส่ searchText ใน dependency

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending': return '#ff9800'; 
      case 'Requested': return '#FF5722'; 
      case 'Assigned': return '#2196f3'; 
      case 'InProgress': return '#9c27b0'; 
      case 'Completed': return '#4caf50'; 
      case 'Cancelled': return '#f44336'; 
      default: return '#757575';
    }
  };

  // --- RENDER ITEM ---
  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      
      <Text style={styles.subText}>📍 {item.locationName || 'Unknown'} | 📂 {item.categoryName || 'General'}</Text>
      <Text style={styles.dateText}>📅 {new Date(item.createdAt).toLocaleDateString('th-TH')}</Text>
      
      <View style={{ marginTop: 15 }}>
        <TouchableOpacity 
            style={[styles.manageButton, { backgroundColor: COLORS.primary || '#455a64', width: '100%', justifyContent: 'center' }]} 
            onPress={() => navigation.navigate('TechnicianIssueDetailScreen', { id: item.id })}
        >
            <Ionicons name="document-text-outline" size={18} color="#fff" style={{ marginRight: 5 }} />
            <Text style={styles.manageButtonText}>จัดการงาน / รายละเอียด</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={customStyles.container}>
      
      {/* ส่วน Filter & Search UI */}
      <View style={{ backgroundColor: '#fff', paddingBottom: 10, elevation: 2 }}>
        
        {/* ✅ Search Bar */}
        <View style={customStyles.searchContainer}>
            <Ionicons name="search" size={20} color="#888" style={{ marginRight: 10 }} />
            <TextInput
                style={customStyles.searchInput}
                placeholder="ค้นหาตามหัวข้อ..."
                value={searchText}
                onChangeText={setSearchText}
                placeholderTextColor="#aaa"
            />
            {searchText.length > 0 && (
                <TouchableOpacity onPress={() => setSearchText('')}>
                    <Ionicons name="close-circle" size={20} color="#ccc" />
                </TouchableOpacity>
            )}
        </View>

        {/* Row 1: Status Filter */}
        <View style={styles.filterContainer}>
            <Text style={{marginLeft: 15, marginBottom: 5, fontWeight: 'bold', color: '#666'}}>สถานะ:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal: 10}}>
              {['All', ...STATUS_OPTIONS].map((status, index) => (
                <TouchableOpacity 
                  key={`${status}-${index}`}
                  style={[
                    styles.filterChip, 
                    filterStatus === status ? styles.filterChipActive : null
                  ]}
                  onPress={() => setFilterStatus(status)}
                >
                  <Text style={[
                    styles.filterText, 
                    filterStatus === status ? styles.filterTextActive : null
                  ]}>
                    {status}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
        </View>
        
        {/* Row 2: Category Filter (ถ้าต้องการแสดง) */}
        {/* ... */}
      </View>

      {/* List Content */}
      {isLoadingIssues ? (
        <ActivityIndicator size="large" style={{ marginTop: 20 }} color={COLORS.primary} />
      ) : (
        <FlatList
          data={filteredIssues}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          refreshing={isFetching}
          onRefresh={refetch}
          contentContainerStyle={{ padding: 15, paddingBottom: 50 }}
          ListEmptyComponent={
            <View style={{alignItems:'center', marginTop: 50}}>
                <MaterialIcons name="assignment-turned-in" size={50} color="#ccc" />
                <Text style={customStyles.emptyText}>ไม่พบงานของคุณในหมวดนี้</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

// เพิ่ม Style สำหรับ Search Bar
const customStyles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F7FA' },
    emptyText: { color: '#999', marginTop: 10, fontSize: 16 },
    // ✅ Styles ใหม่
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F0F0F0',
        margin: 15,
        paddingHorizontal: 15,
        borderRadius: 10,
        height: 45,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#333',
    }
});