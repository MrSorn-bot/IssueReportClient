import React, { useState, useMemo } from 'react';
import { 
  View, Text, FlatList, TouchableOpacity, StyleSheet, 
  Modal, ActivityIndicator, Alert, ScrollView 
} from 'react-native';
import { MaterialIcons, Ionicons, AntDesign } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Dropdown } from 'react-native-element-dropdown'; 

import styles from './IssueScreen.style'; 
import { useGetAllIssuesQuery, useUpdateIssueStatusMutation } from '../../redux/apis/issueApi';
import { useGetTechniciansQuery } from '../../redux/apis/technicianApi';

const STATUS_OPTIONS = ['Pending', 'Requested', 'Assigned', 'InProgress', 'Completed', 'Cancelled', 'Rejected'];

export default function AdminIssueListScreen() {
  const navigation = useNavigation<any>();

  const { data: issuesData, isLoading: isLoadingIssues, refetch, isFetching } = useGetAllIssuesQuery(undefined, {
      refetchOnMountOrArgChange: true 
  });
  const { data: techsData } = useGetTechniciansQuery(undefined); 
  const [updateStatus, { isLoading: isUpdating }] = useUpdateIssueStatusMutation();

  const [filterStatus, setFilterStatus] = useState('All');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<any>(null);
  
  const [tempStatus, setTempStatus] = useState('');
  const [tempAssignee, setTempAssignee] = useState<string | null>(null);
  const [isFocus, setIsFocus] = useState(false); 

  // --- เตรียมข้อมูลสำหรับ Dropdown ---
  
  const statusDropdownData = STATUS_OPTIONS.map(s => ({ label: s, value: s }));

  // ✅✅ แก้ไขตรงนี้: จัด Format ชื่อช่างใน Dropdown
  const techDropdownData = useMemo(() => {
    if (!techsData?.result) return [];
    
    const unassignedOption = [{ label: '-- ไม่ระบุช่าง (Unassigned) --', value: 'UNASSIGNED' }];
    
    const techs = techsData.result.map((t: any) => {
        // จัดรูปแบบ: ชื่อ นามสกุล {แผนก} ความถนัด
        const dept = t.departmentName ? `{${t.departmentName}}` : '';
        const expert = t.expertise || t.specialization || '';

        return {
            label: `${t.firstName} ${t.lastName} ${dept} ${expert}`,
            value: t.userId
        };
    });

    return [...unassignedOption, ...techs];
  }, [techsData]);


  const filteredIssues = useMemo(() => {
    if (!issuesData?.result) return [];
    if (filterStatus === 'All') return issuesData.result;
    return issuesData.result.filter((item: any) => item.status === filterStatus);
  }, [issuesData, filterStatus]);

  const handleOpenModal = (issue: any) => {
    setSelectedIssue(issue);
    setTempStatus(issue.status);
    setTempAssignee(issue.assignedToId || 'UNASSIGNED'); 
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!selectedIssue) return;
    try {
      const finalAssignee = tempAssignee === 'UNASSIGNED' ? null : tempAssignee;

      const payload = {
        id: selectedIssue.id,
        status: tempStatus,
        assignedToId: finalAssignee 
      };
      await updateStatus(payload).unwrap();
      Alert.alert("Success", "อัปเดตงานเรียบร้อยแล้ว");
      setModalVisible(false);
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "ไม่สามารถอัปเดตได้");
    }
  };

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

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 15 }}>
        <TouchableOpacity 
            style={[styles.manageButton, { backgroundColor: '#455a64', flex: 1 }]} 
            onPress={() => navigation.navigate('AdminIssueDetailScreen', { id: item.id })}
        >
            <Ionicons name="document-text-outline" size={18} color="#fff" style={{ marginRight: 5 }} />
            <Text style={styles.manageButtonText}>รายละเอียด</Text>
        </TouchableOpacity>

        <TouchableOpacity 
            style={[styles.manageButton, { flex: 1 }]} 
            onPress={() => handleOpenModal(item)}
        >
            <Ionicons name="settings-outline" size={18} color="#fff" style={{ marginRight: 5 }} />
            <Text style={styles.manageButtonText}>จัดการ</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal: 10}}>
          {['All', ...STATUS_OPTIONS].map((status) => (
            <TouchableOpacity 
              key={status} 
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

      {/* --- MODAL (ใช้ Dropdown) --- */}
      <Modal visible={modalVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={{flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom: 15}}>
                 <Text style={styles.modalHeader}>จัดการงาน #{selectedIssue?.id}</Text>
                 <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <AntDesign name="close" size={24} color="#666" />
                 </TouchableOpacity>
            </View>
            
            <Text style={styles.modalSubHeader} numberOfLines={1}>{selectedIssue?.title}</Text>
            
            {/* 1. Status Dropdown */}
            <Text style={styles.sectionLabel}>สถานะงาน:</Text>
            <Dropdown
                style={[styles.dropdown, isFocus && { borderColor: '#2196f3' }]}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                iconStyle={styles.iconStyle}
                data={statusDropdownData}
                maxHeight={300}
                labelField="label"
                valueField="value"
                placeholder="เลือกสถานะ"
                value={tempStatus}
                onChange={item => setTempStatus(item.value)}
                renderLeftIcon={() => (
                    <MaterialIcons style={styles.icon} color={isFocus ? '#2196f3' : 'black'} name="flag" size={20} />
                )}
            />

            {/* 2. Technician Dropdown */}
            <Text style={styles.sectionLabel}>มอบหมายช่าง:</Text>
            <Dropdown
                style={[styles.dropdown, isFocus && { borderColor: '#2196f3' }]}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                inputSearchStyle={styles.inputSearchStyle}
                iconStyle={styles.iconStyle}
                data={techDropdownData}
                search 
                maxHeight={300}
                labelField="label"
                valueField="value"
                placeholder="เลือกช่าง (หรือค้นหา)"
                searchPlaceholder="พิมพ์ชื่อช่าง..."
                value={tempAssignee}
                onFocus={() => setIsFocus(true)}
                onBlur={() => setIsFocus(false)}
                onChange={item => setTempAssignee(item.value)}
                renderLeftIcon={() => (
                    <Ionicons style={styles.icon} color={isFocus ? '#2196f3' : 'black'} name="person" size={20} />
                )}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={[styles.modalBtn, styles.cancelBtn]} 
                onPress={() => setModalVisible(false)}
              >
                <Text style={[styles.btnText, {color: '#333'}]}>ยกเลิก</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalBtn, styles.saveBtn]} 
                onPress={handleSave}
                disabled={isUpdating}
              >
                {isUpdating ? <ActivityIndicator color="#fff"/> : <Text style={styles.btnText}>บันทึก</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}