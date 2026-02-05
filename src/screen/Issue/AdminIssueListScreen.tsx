import React, { useState, useMemo } from 'react';
import { 
  View, Text, FlatList, TouchableOpacity, 
  ActivityIndicator, ScrollView 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons'; // ลบ AntDesign, MaterialIcons ที่ไม่ได้ใช้ออก
import { useNavigation } from '@react-navigation/native';

import styles from './IssueScreen.style'; 
import { useGetAllIssuesQuery } from '../../redux/apis/issueApi'; // ลบ useUpdateIssueStatusMutation
import { useGetIssueCategoriesQuery } from '../../redux/apis/issueCategoryApi'; 

const STATUS_OPTIONS = ['Pending', 'Requested', 'Assigned', 'InProgress', 'Completed', 'Cancelled', 'Rejected'];

export default function AdminIssueListScreen() {
  const navigation = useNavigation<any>();

  // --- API HOOKS ---
  // 1. ดึงรายการแจ้งซ่อม
  const { data: issuesData, isLoading: isLoadingIssues, refetch, isFetching } = useGetAllIssuesQuery(undefined, {
      refetchOnMountOrArgChange: true 
  });
  
  // 2. เรียกข้อมูลหมวดหมู่ปัญหา (สำหรับ Filter)
  const { data: catData } = useGetIssueCategoriesQuery(undefined); 

  // --- STATE ---
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterCategory, setFilterCategory] = useState('All');

  // --- DATA PREPARATION ---

  // เตรียมข้อมูล List หมวดหมู่สำหรับปุ่ม Filter
  const categoryOptions = useMemo(() => {
      if (!catData?.result) return ['All'];
      const cats = catData.result.map((c: any) => c.name);
      return ['All', ...cats]; 
  }, [catData]);


  // --- FILTER LOGIC ---
  const filteredIssues = useMemo(() => {
    if (!issuesData?.result) return [];
    
    return issuesData.result.filter((item: any) => {
        // 1. กรอง Status
        const matchStatus = filterStatus === 'All' || item.status === filterStatus;

        // 2. กรอง Category
        const matchCategory = filterCategory === 'All' || item.categoryName === filterCategory;

        return matchStatus && matchCategory;
    });
  }, [issuesData, filterStatus, filterCategory]);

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

  // --- RENDER ---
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
      
      <View style={styles.assigneeRow}>
        <Ionicons name="person-circle-outline" size={20} color="#555" />
        <Text style={styles.assigneeText}>
          {item.assignedToName ? `Tech: ${item.assignedToName}` : "สถานะ: ยังไม่ระบุช่าง"}
        </Text>
      </View>

      {/* ✅ เหลือแค่ปุ่มรายละเอียดปุ่มเดียว */}
      <View style={{ marginTop: 15 }}>
        <TouchableOpacity 
            style={[styles.manageButton, { backgroundColor: '#455a64', width: '100%', justifyContent: 'center' }]} 
            onPress={() => navigation.navigate('AdminIssueDetailScreen', { id: item.id })}
        >
            <Ionicons name="document-text-outline" size={18} color="#fff" style={{ marginRight: 5 }} />
            <Text style={styles.manageButtonText}>รายละเอียด</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      
      {/* ส่วน Filter UI */}
      <View style={{ backgroundColor: '#fff', paddingBottom: 10 }}>
        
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

        {/* Row 2: Category Filter */}
        <View style={[styles.filterContainer, { marginTop: 10 }]}>
            <Text style={{marginLeft: 15, marginBottom: 5, fontWeight: 'bold', color: '#666'}}>หมวดหมู่:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal: 10}}>
              {categoryOptions.map((cat, index) => (
                <TouchableOpacity 
                  key={`${cat}-${index}`}
                  style={[
                      styles.filterChip, 
                      filterCategory === cat ? { backgroundColor: '#009688', borderColor: '#009688' } : null
                  ]}
                  onPress={() => setFilterCategory(cat)}
                >
                  <Text style={[
                      styles.filterText, 
                      filterCategory === cat ? styles.filterTextActive : null
                  ]}>
                      {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
        </View>

      </View>

      {isLoadingIssues ? (
        <ActivityIndicator size="large" style={{ marginTop: 20 }} />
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
                <Text style={styles.emptyText}>ไม่พบรายการแจ้งซ่อม</Text>
            </View>
          }
        />
      )}
      
      {/* ลบ Modal ออกไปแล้ว */}
    </View>
  );
}