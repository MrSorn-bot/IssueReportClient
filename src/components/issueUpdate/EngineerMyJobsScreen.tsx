import React, { useState, useMemo } from 'react';
import { 
  View, Text, FlatList, TouchableOpacity, 
  ActivityIndicator, ScrollView, StyleSheet, TextInput 
} from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux'; 

// API & Styles
import { useGetAllIssuesQuery } from '../../redux/apis/issueApi'; 
import { RootState } from '../../redux/store'; 
import { COLORS } from '../../common';
import styles from '../../screen/Issue/IssueScreen.style'; 
import { SafeAreaView } from 'react-native-safe-area-context';

export default function EngineerMyJobsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  
  // รับ params: viewMode ('Active' | 'Completed' | 'Cancelled') และ title
  const { viewMode = 'Active', title = 'รายการงาน' } = route.params || {};

  const userInfo = useSelector((state: RootState) => state.userAuthStore);
  const myUserId = userInfo?.id || userInfo?.nameid;

  // --- API HOOKS ---
  const { data: issuesData, isLoading: isLoadingIssues, refetch, isFetching } = useGetAllIssuesQuery(undefined, {
      refetchOnMountOrArgChange: true 
  });

  // --- STATE ---
  const [searchText, setSearchText] = useState(''); 

  // --- FILTER LOGIC ---
  const myIssues = useMemo(() => {
      if (!issuesData?.result || !myUserId) return [];
      
      return issuesData.result.filter((item: any) => {
          // 1. ต้องเป็นงานของฉัน
          const isMyJob = item.assignedToId?.toString().toLowerCase() === myUserId.toString().toLowerCase();
          if (!isMyJob) return false;

          // 2. กรองตาม View Mode
          if (viewMode === 'Completed') {
              return item.status === 'Completed';
          } else if (viewMode === 'Cancelled') {
              return item.status === 'Cancelled' || item.status === 'Rejected';
          } else {
              // Default: Active (Assigned, InProgress)
              return item.status === 'Assigned' || item.status === 'InProgress';
          }
      });
  }, [issuesData, myUserId, viewMode]);

  const filteredIssues = useMemo(() => {
    return myIssues.filter((item: any) => {
        return item.title.toLowerCase().includes(searchText.toLowerCase());
    });
  }, [myIssues, searchText]);

  const getStatusColor = (status: string) => {
    switch (status) {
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
      
      <Text style={styles.subText}>📍 {item.locationName || 'Unknown'} | 📂 {item.categoryName || '-'}</Text>
      <Text style={styles.dateText}>📅 {new Date(item.createdAt).toLocaleDateString('th-TH')}</Text>
      
      <View style={{ marginTop: 15 }}>
        <TouchableOpacity 
            style={[styles.manageButton, { backgroundColor: COLORS.primary || '#455a64', width: '100%', justifyContent: 'center' }]} 
            onPress={() => navigation.navigate('TechnicianIssueDetailScreen', { id: item.id })}
        >
            <Ionicons name="document-text-outline" size={18} color="#fff" style={{ marginRight: 5 }} />
            <Text style={styles.manageButtonText}>รายละเอียด</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F5F7FA' }}>
    <View style={customStyles.container}>
      
      {/* Header */}
      <View style={customStyles.headerContainer}>
         <TouchableOpacity onPress={() => navigation.goBack()} style={{flexDirection:'row', alignItems:'center'}}>
            <Ionicons name="arrow-back" size={24} color="#333" />
         </TouchableOpacity>
         <Text style={customStyles.headerTitle}>{title}</Text>
         <View style={{width: 24}} /> 
      </View>

      {/* Search Bar */}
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
                <Text style={customStyles.emptyText}>ไม่พบข้อมูลในหมวดนี้</Text>
            </View>
          }
        />
      )}
    </View>
    </SafeAreaView>
  );
}

const customStyles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F7FA' },
    headerContainer: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        padding: 15, backgroundColor: '#fff', elevation: 2
    },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
    emptyText: { color: '#999', marginTop: 10, fontSize: 16 },
    searchContainer: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#fff', margin: 15, paddingHorizontal: 15,
        borderRadius: 10, height: 45, elevation: 1, borderWidth: 1, borderColor: '#ddd'
    },
    searchInput: { flex: 1, fontSize: 16, color: '#333' }
});