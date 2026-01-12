// AdminIssueListScreen.tsx

import React, { useState, useMemo } from 'react';
import { 
  View, Text, FlatList, TouchableOpacity, StyleSheet, 
  Modal, ActivityIndicator, Alert, ScrollView 
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import styles from './IssueScreen.style';

// ✅ 1. เพิ่ม import useNavigation
import { useNavigation } from '@react-navigation/native';

import { useGetAllIssuesQuery, useUpdateIssueStatusMutation } from '../../redux/apis/issueApi';
import { useGetTechniciansQuery } from '../../redux/apis/technicianApi';

const STATUS_OPTIONS = ['Pending', 'Assigned', 'InProgress', 'Completed', 'Cancelled', 'Rejected'];

export default function AdminIssueListScreen() {
  // ✅ 2. ประกาศตัวแปร navigation
  const navigation = useNavigation<any>();

  const { data: issuesData, isLoading: isLoadingIssues, refetch, isFetching } = useGetAllIssuesQuery();
  const { data: techsData } = useGetTechniciansQuery(); 
  const [updateStatus, { isLoading: isUpdating }] = useUpdateIssueStatusMutation();

  const [filterStatus, setFilterStatus] = useState('All');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<any>(null);
  
  const [tempStatus, setTempStatus] = useState('');
  const [tempAssignee, setTempAssignee] = useState<string | null>(null);

  const filteredIssues = useMemo(() => {
    if (!issuesData?.result) return [];
    if (filterStatus === 'All') return issuesData.result;
    return issuesData.result.filter((item: any) => item.status === filterStatus);
  }, [issuesData, filterStatus]);

  const handleOpenModal = (issue: any) => {
    setSelectedIssue(issue);
    setTempStatus(issue.status);
    setTempAssignee(issue.assignedToId); 
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!selectedIssue) return;
    try {
      const payload = {
        id: selectedIssue.id,
        status: tempStatus,
        assignedToId: tempAssignee 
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
      case 'Assigned': return '#2196f3';
      case 'InProgress': return '#9c27b0';
      case 'Completed': return '#4caf50';
      case 'Cancelled': return '#f44336';
      default: return '#757575';
    }
  };

  // ✅ 3. แก้ไข renderItem: เพิ่มปุ่มรายละเอียดคู่กับปุ่มจัดการ
  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      
      <Text style={styles.subText}>📍 {item.locationName} | 📂 {item.categoryName}</Text>
      <Text style={styles.dateText}>📅 {new Date(item.createdAt).toLocaleDateString()}</Text>
      
      <View style={styles.assigneeRow}>
        <Ionicons name="person-circle-outline" size={20} color="#555" />
        <Text style={styles.assigneeText}>
          {item.assignedToName ? `Tech: ${item.assignedToName}` : "ยังไม่ระบุช่าง"}
        </Text>
      </View>

      {/* --- ส่วนปุ่ม Action (แก้ไขใหม่) --- */}
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 15 }}>
        
        {/* ปุ่ม 1: รายละเอียด (สีเทาเข้ม) */}
        <TouchableOpacity 
            style={[styles.manageButton, { backgroundColor: '#455a64', flex: 1 }]} 
            onPress={() => navigation.navigate('AdminIssueDetailScreen', { id: item.id })}
        >
            <Ionicons name="document-text-outline" size={18} color="#fff" style={{ marginRight: 5 }} />
            <Text style={styles.manageButtonText}>รายละเอียด</Text>
        </TouchableOpacity>

        {/* ปุ่ม 2: จัดการ/มอบหมาย (สีเดิม/สีหลัก) */}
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
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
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
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={<Text style={styles.emptyText}>ไม่พบรายการแจ้งซ่อม</Text>}
        />
      )}

      {/* Modal Code (คงเดิม) */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalHeader}>จัดการงาน #{selectedIssue?.id}</Text>
            <Text style={styles.modalSubHeader}>{selectedIssue?.title}</Text>
            
            <ScrollView style={{ maxHeight: 400 }}>
              <Text style={styles.sectionLabel}>สถานะงาน:</Text>
              <View style={styles.statusGrid}>
                {STATUS_OPTIONS.map((status) => (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.statusOption, 
                      tempStatus === status 
                        ? { backgroundColor: getStatusColor(status), borderColor: getStatusColor(status) } 
                        : null
                    ]}
                    onPress={() => setTempStatus(status)}
                  >
                    <Text style={[
                      styles.statusOptionText, 
                      tempStatus === status ? { color: 'white' } : null
                    ]}>
                      {status}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.sectionLabel}>มอบหมายช่าง:</Text>
              <View style={styles.techListContainer}>
                <TouchableOpacity 
                  style={[
                    styles.techOption, 
                    tempAssignee === null ? styles.techOptionSelected : null
                  ]}
                  onPress={() => setTempAssignee(null)}
                >
                  <Text style={tempAssignee === null ? styles.techTextSelected : styles.techText}>
                    -- ไม่ระบุช่าง --
                  </Text>
                </TouchableOpacity>

                {techsData?.result?.map((tech: any) => (
                  <TouchableOpacity
                    key={tech.userId} 
                    style={[
                      styles.techOption, 
                      tempAssignee === tech.userId ? styles.techOptionSelected : null
                    ]}
                    onPress={() => setTempAssignee(tech.userId)}
                  >
                    <View style={{flexDirection:'row', alignItems:'center'}}>
                        <Ionicons name="construct" size={16} color={tempAssignee === tech.userId ? "white" : "#555"} />
                        <Text style={[
                            styles.techText, 
                            tempAssignee === tech.userId ? styles.techTextSelected : null
                        ]}> {tech.firstName} {tech.lastName} ({tech.specialization})</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={[styles.modalBtn, styles.cancelBtn]} 
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.btnText}>ยกเลิก</Text>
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