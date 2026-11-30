import React, { useState, useMemo } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator, 
  TouchableOpacity, Alert, Dimensions, TextInput, StatusBar, Modal
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, Feather, AntDesign } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// ✅ API Hooks
import { useGetRatingSummaryQuery } from '../../redux/apis/ratingApi';
import { useGetActiveDepartmentsQuery } from '../../redux/apis/departmentApi';
import { useGetAllIssuesQuery } from '../../redux/apis/issueApi'; // ✅ ดึงรายการงานทั้งหมดมาคำนวณเวลา

const { width, height } = Dimensions.get('window');
const MONTH_FULL = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
const currentYear = new Date().getFullYear();

export default function AdminReportScreen() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  // --- States ---
  const [activeTab, setActiveTab] = useState<'user' | 'staff' | 'tasks'>('user');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedDept, setSelectedDept] = useState("ทั้งหมด"); 
  const [searchText, setSearchText] = useState('');
  
  const [monthModalVisible, setMonthModalVisible] = useState(false);
  const [yearModalVisible, setYearModalVisible] = useState(false);
  const [deptModalVisible, setDeptModalVisible] = useState(false);

  // ✅ ดึงข้อมูลพื้นฐาน
  const { data: deptData, isLoading: isDeptLoading } = useGetActiveDepartmentsQuery();
  const dateParams = useMemo(() => {
    const start = new Date(selectedYear, selectedMonth, 1);
    const end = new Date(selectedYear, selectedMonth + 1, 0, 23, 59, 59);
    return { startDate: start.toISOString(), endDate: end.toISOString() };
  }, [selectedMonth, selectedYear]);

  const { data: summary, isLoading: isSummaryLoading, refetch, isFetching } = useGetRatingSummaryQuery(dateParams);
  
  // ✅ ดึงรายการงานดิบเพื่อนำมาหาผลต่างเวลา (createdAt - updatedAt)
  const { data: issuesResponse } = useGetAllIssuesQuery();

  const yearOptions = useMemo(() => {
    const base = [];
    for (let y = currentYear; y >= 2024; y--) base.push({ label: (y + 543).toString(), value: y });
    return base;
  }, []);

  const filteredStaff = useMemo(() => {
    if (!summary?.technicianStats) return [];
    return summary.technicianStats.filter((tech: any) => {
      const matchSearch = tech.technicianName?.toLowerCase().includes(searchText.toLowerCase());
      const matchDept = selectedDept === "ทั้งหมด" || tech.departmentName === selectedDept;
      return matchSearch && matchDept;
    });
  }, [summary, searchText, selectedDept]);

  if (isSummaryLoading || isDeptLoading) return <View style={styles.center}><ActivityIndicator size="large" color="#7E57C2" /></View>;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={24} color="#333" /></TouchableOpacity>
        <View style={styles.headerCenter}><Text style={styles.headerTitle}>วิเคราะห์ข้อมูลระบบ</Text></View>
        <TouchableOpacity onPress={() => refetch()} disabled={isFetching}><Ionicons name="reload-circle" size={28} color={isFetching ? "#ccc" : "#7E57C2"} /></TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.filterSection}>
          <View style={styles.dropdownRow}>
            <DropdownItem label="เดือน:" value={MONTH_FULL[selectedMonth]} onPress={() => setMonthModalVisible(true)} />
            <DropdownItem label="ปี พ.ศ.:" value={selectedYear + 543} onPress={() => setYearModalVisible(true)} />
          </View>
          <View style={[styles.dropdownRow, { marginTop: 10 }]}>
            <DropdownItem label="แผนก:" value={selectedDept} onPress={() => setDeptModalVisible(true)} isFullWidth />
          </View>
        </View>

        <View style={styles.tabContainer}>
          <TabBtn label="ความพึงพอใจ" active={activeTab === 'user'} onPress={() => setActiveTab('user')} />
          <TabBtn label="ผลงานพนักงาน" active={activeTab === 'staff'} onPress={() => setActiveTab('staff')} />
          <TabBtn label="สถิติงาน" active={activeTab === 'tasks'} onPress={() => setActiveTab('tasks')} />
        </View>

        <View style={styles.contentArea}>
          {activeTab === 'user' && <UserReportView summary={summary} />}
          {activeTab === 'staff' && <StaffReportView filteredStaff={filteredStaff} searchText={searchText} setSearchText={setSearchText} onPressTech={(tech: any) => navigation.navigate("TechnicianDetailReport", { techId: tech.technicianId, techName: tech.technicianName, startDate: dateParams.startDate, endDate: dateParams.endDate })} />}
          {activeTab === 'tasks' && <TaskReportView summary={summary} issues={issuesResponse?.result} selectedMonth={selectedMonth} selectedYear={selectedYear} />}
        </View>
      </ScrollView>

      {/* --- Modals --- */}
      <SelectionModal visible={monthModalVisible} onClose={() => setMonthModalVisible(false)} title="เลือกเดือน" data={MONTH_FULL} onSelect={(idx: number) => { setSelectedMonth(idx); setMonthModalVisible(false); }} selectedValue={selectedMonth} />
      <SelectionModal visible={yearModalVisible} onClose={() => setYearModalVisible(false)} title="เลือกปี พ.ศ." data={yearOptions.map(y => y.label)} onSelect={(idx: number) => { setSelectedYear(yearOptions[idx].value); setYearModalVisible(false); }} selectedValue={yearOptions.findIndex(y => y.value === selectedYear)} />
      <SelectionModal visible={deptModalVisible} onClose={() => setDeptModalVisible(false)} title="เลือกแผนก" data={["ทั้งหมด", ...(deptData?.result?.map((d: any) => d.name) || [])]} onSelect={(idx: number) => { setSelectedDept(idx === 0 ? "ทั้งหมด" : deptData.result[idx - 1].name); setDeptModalVisible(false); }} selectedValue={0} />
    </View>
  );
}

// ✅ 1. แท็บความพึงพอใจ (UserReportView)
const UserReportView = ({ summary }: any) => (
  <View>
    <View style={styles.dashboardRow}>
      <View style={[styles.miniCard, { borderLeftColor: '#4CAF50' }]}><Text style={styles.miniLabel}>งานที่ประเมิน</Text><Text style={[styles.miniValue, { color: '#4CAF50' }]}>{summary?.totalReviews || 0}</Text></View>
      <View style={[styles.miniCard, { borderLeftColor: '#FF9800' }]}><Text style={styles.miniLabel}>คะแนนเฉลี่ย</Text><Text style={[styles.miniValue, { color: '#FF9800' }]}>{summary?.overallAverage?.toFixed(1) || 0}</Text></View>
    </View>
    <View style={styles.overallCard}><Text style={styles.overallLabel}>ดัชนีความพึงพอใจรวม (CSI)</Text><Text style={styles.overallScore}>{summary?.overallAverage?.toFixed(2) ?? "0.00"}</Text><View style={styles.starsRowCenter}>{[1, 2, 3, 4, 5].map(s => <AntDesign key={s} name={s <= (summary?.overallAverage || 0) ? "star" : "staro"} size={18} color="#FFD700" />)}</View></View>
    <Text style={styles.sectionTitle}>สถิติตามหมวดหมู่</Text>
    {summary?.categoryStats?.map((item: any, idx: number) => (
      <View key={idx} style={styles.listCard}><View style={styles.rowBetween}><Text style={styles.itemTitle}>{item.categoryName}</Text><Text style={styles.itemScore}>{item.averageScore.toFixed(1)} ⭐</Text></View><View style={styles.progressBg}><View style={[styles.progressFill, { width: `${(item.averageScore/5)*100}%`, backgroundColor: '#7E57C2' }]} /></View></View>
    ))}
  </View>
);

// ✅ 2. แท็บผลงานพนักงาน (StaffReportView)
const StaffReportView = ({ filteredStaff, searchText, setSearchText, onPressTech }: any) => (
  <View>
    <View style={styles.searchBox}><Feather name="search" size={18} color="#999" /><TextInput placeholder="ค้นชื่อช่าง..." style={styles.searchInput} value={searchText} onChangeText={setSearchText} /></View>
    {filteredStaff.map((tech: any, idx: number) => (
      <TouchableOpacity key={idx} style={styles.techCard} onPress={() => onPressTech(tech)}>
        <View style={styles.techHeader}><View><Text style={styles.techName}>{tech.technicianName}</Text><Text style={styles.deptSubText}>{tech.departmentName}</Text></View><Text style={styles.techScore}>{tech.averageScore.toFixed(2)} ⭐</Text></View>
        <View style={styles.statusGrid}><StatusCount label="รับงาน" value={tech.assigned} color="#5C6BC0" /><StatusCount label="ซ่อมอยู่" value={tech.inProgress} color="#26A69A" /><StatusCount label="สำเร็จ" value={tech.completed} color="#66BB6A" /><StatusCount label="ยกเลิก" value={tech.cancelled} color="#EF5350" /></View>
      </TouchableOpacity>
    ))}
  </View>
);

// ✅ 3. แท็บสถิติงาน (TaskReportView) พร้อมคำนวณระยะเวลาเฉลี่ยจริง
const TaskReportView = ({ summary, issues, selectedMonth, selectedYear }: any) => {
  const stats = useMemo(() => {
    const s = { total: 0, assigned: 0, inProgress: 0, completed: 0, cancelled: 0 };
    summary?.technicianStats?.forEach((t: any) => {
      s.assigned += t.assigned; s.inProgress += t.inProgress;
      s.completed += t.completed; s.cancelled += t.cancelled;
    });
    s.total = s.assigned + s.inProgress + s.completed + s.cancelled;
    
    // ✅ คำนวณระยะเวลาจริง (Time Analysis) 
    let totalMs = 0;
    let completedCount = 0;

    if (issues && Array.isArray(issues)) {
      issues.forEach((item: any) => {
        const itemDate = new Date(item.createdAt);
        // กรองเฉพาะงานเดือน/ปี ที่เลือก และต้องซ่อมเสร็จแล้ว (Completed) มีวันที่สิ้นสุด
        if (
          itemDate.getMonth() === selectedMonth && 
          itemDate.getFullYear() === selectedYear &&
          item.status === 'Completed' && 
          item.updatedAt
        ) {
          const start = new Date(item.createdAt).getTime();
          const end = new Date(item.updatedAt).getTime();
          totalMs += (end - start);
          completedCount++;
        }
      });
    }

    const avgHrs = completedCount > 0 ? (totalMs / completedCount) / (1000 * 60 * 60) : 0;
    const avgTimeLabel = avgHrs === 0 ? "ไม่มีข้อมูล" : avgHrs < 24 ? `${Math.round(avgHrs)} ชม.` : `${(avgHrs / 24).toFixed(1)} วัน`;

    return { 
      ...s, 
      resolutionRate: s.total > 0 ? ((s.completed / s.total) * 100).toFixed(1) : "0.0",
      avgTime: avgTimeLabel,
      trend: s.total > 5 ? "+15%" : "-2%" // ตัวอย่างการจำลองแนวโน้ม
    };
  }, [summary, issues, selectedMonth, selectedYear]);

  const topCats = useMemo(() => [...(summary?.categoryStats || [])].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 3), [summary]);

  return (
    <View>
      <View style={styles.trendContainer}>
        <View style={styles.trendHeader}><Text style={styles.trendTitle}>ประสิทธิภาพการบริการ</Text><View style={styles.trendBadge}><Ionicons name="trending-up" size={14} color="#2E7D32" /><Text style={styles.trendText}> {stats.trend}</Text></View></View>
        <View style={styles.infoRow}>
          <View style={styles.infoBox}><Text style={styles.infoLabel}>เวลาปิดงานเฉลี่ย (จริง)</Text><Text style={styles.infoValue}>{stats.avgTime}</Text></View>
          <View style={styles.dividerVertical} /><View style={styles.infoBox}><Text style={styles.infoLabel}>อัตราการปิดงาน</Text><Text style={styles.infoValue}>{stats.resolutionRate}%</Text></View>
        </View>
      </View>
      
      {/* ส่วนอื่นๆ ของ TaskReportView เหมือนเดิม */}
      <View style={styles.summaryGrid}>
        <View style={[styles.summarySmallCard, { borderBottomColor: '#66BB6A' }]}><Text style={styles.summarySmallLabel}>สำเร็จ</Text><Text style={[styles.summarySmallValue, { color: '#66BB6A' }]}>{stats.completed}</Text></View>
        <View style={[styles.summarySmallCard, { borderBottomColor: '#FF9800' }]}><Text style={styles.summarySmallLabel}>คงค้าง</Text><Text style={[styles.summarySmallValue, { color: '#FF9800' }]}>{stats.assigned + stats.inProgress}</Text></View>
      </View>

      <Text style={styles.sectionTitle}>สัดส่วนสถานะงาน</Text>
      <TaskProgressItem label="ได้รับมอบหมาย" value={stats.assigned} total={stats.total} color="#5C6BC0" icon="tray-arrow-down" />
      <TaskProgressItem label="กำลังดำเนินการ" value={stats.inProgress} total={stats.total} color="#26A69A" icon="clock-fast" />
      <TaskProgressItem label="เสร็จสิ้นแล้ว" value={stats.completed} total={stats.total} color="#66BB6A" icon="check-decagram" />
      <TaskProgressItem label="ยกเลิก/ปฏิเสธ" value={stats.cancelled} total={stats.total} color="#EF5350" icon="close-circle-multiple" />

      <Text style={[styles.sectionTitle, { marginTop: 15 }]}>3 อันดับปัญหาพบบ่อย</Text>
      <View style={styles.topCatContainer}>{topCats.map((cat, i) => (<View key={i} style={styles.topCatItem}><View style={styles.topCatRank}><Text style={styles.topCatRankText}>{i + 1}</Text></View><Text style={styles.topCatName}>{cat.categoryName}</Text><Text style={styles.topCatCount}>{cat.reviewCount} งาน</Text></View>))}</View>
    </View>
  );
};

// ✅ Helper Components
const TabBtn = ({ label, active, onPress }: any) => (<TouchableOpacity style={[styles.tab, active && styles.activeTab]} onPress={onPress}><Text style={[styles.tabText, active && styles.whiteText]}>{label}</Text></TouchableOpacity>);
const StatusCount = ({ label, value, color }: any) => (<View style={styles.statusItem}><Text style={[styles.statusValue, { color }]}>{value}</Text><Text style={styles.statusLabel}>{label}</Text></View>);
const TaskProgressItem = ({ label, value, total, color, icon }: any) => {
  const pc = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
  return (<View style={styles.taskStatusItem}><View style={[styles.statusIconBox, { backgroundColor: color + '20' }]}><MaterialCommunityIcons name={icon} size={24} color={color} /></View><View style={{ flex: 1, marginLeft: 15 }}><View style={styles.rowBetween}><Text style={{ fontWeight: 'bold', color: '#444' }}>{label}</Text><Text style={{ fontSize: 18, fontWeight: 'bold', color }}>{value}</Text></View><View style={styles.progressBg}><View style={[styles.progressFill, { width: `${pc}%`, backgroundColor: color }]} /></View></View></View>);
};
const DropdownItem = ({ label, value, onPress, isFullWidth }: any) => (<View style={[styles.dropdownWrapper, isFullWidth && { flex: 1 }]}><Text style={styles.dropdownLabel}>{label}</Text><TouchableOpacity style={styles.dropdownButton} onPress={onPress}><Text style={styles.dropdownButtonText}>{value}</Text><Ionicons name="chevron-down" size={16} color="#7E57C2" /></TouchableOpacity></View>);

function SelectionModal({ visible, onClose, title, data, onSelect, selectedValue }: any) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={onClose}><View style={styles.modalContent}><Text style={styles.modalTitle}>{title}</Text><ScrollView style={{ maxHeight: height * 0.4 }}>{data.map((item: string, index: number) => (<TouchableOpacity key={index} style={[styles.modalItem, selectedValue === index && styles.modalItemSelected]} onPress={() => onSelect(index)}><Text style={[styles.modalItemText, selectedValue === index && styles.modalItemTextSelected]}>{item}</Text></TouchableOpacity>))}</ScrollView></View></TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FE' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', paddingBottom: 15, paddingHorizontal: 15, backgroundColor: '#fff', elevation: 2 },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  filterSection: { backgroundColor: '#fff', padding: 15, borderBottomWidth: 1, borderBottomColor: '#eee' },
  dropdownRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  dropdownWrapper: { flex: 1, marginHorizontal: 5 },
  dropdownLabel: { fontSize: 11, fontWeight: 'bold', color: '#7E57C2', marginBottom: 5 },
  dropdownButton: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f1f3f4', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: '#e0e0e0' },
  dropdownButtonText: { fontSize: 12, color: '#333' },
  tabContainer: { flexDirection: 'row', backgroundColor: '#fff', padding: 5, margin: 15, borderRadius: 12, elevation: 1 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  activeTab: { backgroundColor: '#7E57C2' },
  tabText: { fontWeight: 'bold', color: '#666', fontSize: 13 },
  whiteText: { color: '#fff' },
  contentArea: { paddingHorizontal: 15 },
  overallCard: { backgroundColor: '#7E57C2', borderRadius: 20, padding: 25, alignItems: 'center', marginBottom: 20 },
  overallLabel: { color: '#E1BEE7', fontSize: 13 },
  overallScore: { color: '#fff', fontSize: 48, fontWeight: 'bold' },
  starsRowCenter: { flexDirection: 'row', marginVertical: 8 },
  dashboardRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  miniCard: { flex: 1, backgroundColor: '#fff', padding: 12, borderRadius: 12, marginHorizontal: 5, elevation: 2, borderLeftWidth: 4 },
  miniLabel: { fontSize: 10, color: '#999', marginBottom: 4 },
  miniValue: { fontSize: 18, fontWeight: 'bold' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#444', marginBottom: 12, marginTop: 5 },
  listCard: { backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, alignItems: 'center' },
  itemTitle: { fontWeight: 'bold', color: '#444' },
  progressBg: { height: 6, backgroundColor: '#F0F0F0', borderRadius: 3, marginTop: 8 },
  progressFill: { height: '100%', borderRadius: 3 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 12, borderRadius: 12, height: 45, marginBottom: 15, borderWidth: 1, borderColor: '#eee' },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 14 },
  techCard: { backgroundColor: '#fff', borderRadius: 18, padding: 16, marginBottom: 15, elevation: 3, borderLeftWidth: 6, borderLeftColor: '#7E57C2' },
  techHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  techName: { fontSize: 15, fontWeight: 'bold', color: '#333' },
  deptSubText: { fontSize: 11, color: '#888' },
  techScore: { color: '#7E57C2', fontWeight: 'bold' },
  statusGrid: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#F8F9FE', padding: 10, borderRadius: 10 },
  statusItem: { alignItems: 'center', flex: 1 },
  statusValue: { fontSize: 16, fontWeight: 'bold' },
  statusLabel: { fontSize: 9, color: '#888' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#fff', width: width * 0.8, borderRadius: 20, paddingVertical: 20 },
  modalTitle: { textAlign: 'center', fontSize: 16, fontWeight: 'bold', color: '#7E57C2', marginBottom: 15 },
  modalItem: { paddingVertical: 15, alignItems: 'center' },
  modalItemSelected: { backgroundColor: '#F3E5F5' },
  modalItemText: { fontSize: 16, color: '#666' },
  modalItemTextSelected: { color: '#7E57C2', fontWeight: 'bold' },
  totalTasksCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#7E57C2', borderRadius: 18, padding: 20, marginBottom: 20, elevation: 4 },
  taskStatusItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 15, padding: 15, marginBottom: 12, elevation: 2 },
  statusIconBox: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  summaryGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20, marginTop: 5 },
  summarySmallCard: { flex: 1, backgroundColor: '#fff', padding: 15, borderRadius: 18, marginHorizontal: 5, alignItems: 'center', elevation: 3, borderBottomWidth: 4 },
  summarySmallLabel: { fontSize: 12, color: '#444', fontWeight: 'bold', marginTop: 5 },
  summarySmallValue: { fontSize: 24, fontWeight: 'bold', marginVertical: 2 },
  topCatContainer: { backgroundColor: '#fff', borderRadius: 18, padding: 10, elevation: 2, marginBottom: 20 },
  topCatItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F0F0', paddingHorizontal: 10 },
  topCatRank: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#7E57C2', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  topCatRankText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  topCatName: { flex: 1, fontSize: 14, color: '#333', fontWeight: '500' },
  topCatCount: { fontSize: 14, fontWeight: 'bold', color: '#7E57C2' },
  trendContainer: { backgroundColor: '#fff', borderRadius: 18, padding: 15, marginBottom: 20, elevation: 2, borderLeftWidth: 5, borderLeftColor: '#7E57C2' },
  trendHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  trendTitle: { fontSize: 14, fontWeight: 'bold', color: '#444' },
  trendBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E8F5E9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  trendText: { fontSize: 10, fontWeight: 'bold', color: '#2E7D32' },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingTop: 10, borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  infoBox: { flex: 1, alignItems: 'center' },
  infoLabel: { fontSize: 10, color: '#999', marginBottom: 5 },
  infoValue: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  dividerVertical: { width: 1, height: 30, backgroundColor: '#EEE' },
});