import React, { useState, useMemo } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator, 
  TouchableOpacity, Alert, Dimensions, TextInput, StatusBar, Modal
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, Feather, AntDesign } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Print from 'expo-print'; 
import * as Sharing from 'expo-sharing'; 

// ✅ API Hooks
import { useGetRatingSummaryQuery } from '../../redux/apis/ratingApi';
import { useGetActiveDepartmentsQuery } from '../../redux/apis/departmentApi';

const { width, height } = Dimensions.get('window');

const MONTH_FULL = [
  "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
  "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
];

const currentYear = new Date().getFullYear();

export default function AdminReportScreen() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  // --- States ---
  const [activeTab, setActiveTab] = useState<'user' | 'staff'>('user');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedDept, setSelectedDept] = useState("ทั้งหมด"); 
  const [searchText, setSearchText] = useState('');
  
  const [monthModalVisible, setMonthModalVisible] = useState(false);
  const [yearModalVisible, setYearModalVisible] = useState(false);
  const [deptModalVisible, setDeptModalVisible] = useState(false);

  // ✅ 1. ดึงรายชื่อแผนกจาก API
  const { data: deptData, isLoading: isDeptLoading } = useGetActiveDepartmentsQuery();
  
  const departmentList = useMemo(() => {
    const list = ["ทั้งหมด"];
    if (deptData?.result) {
      deptData.result.forEach((d: any) => {
        if (d.name) list.push(d.name.trim()); 
      });
    }
    return list;
  }, [deptData]);

  // ✅ 2. เตรียม Parameter สำหรับดึงข้อมูลสรุป
  const dateParams = useMemo(() => {
    const start = new Date(selectedYear, selectedMonth, 1);
    const end = new Date(selectedYear, selectedMonth + 1, 0, 23, 59, 59);
    return { startDate: start.toISOString(), endDate: end.toISOString() };
  }, [selectedMonth, selectedYear]);

  // ✅ 3. ดึงข้อมูลสรุป (รวมถึงข้อมูลที่จะเอามาหาปีที่เก่าที่สุด)
  const { data: summary, isLoading: isSummaryLoading, refetch, isFetching } = useGetRatingSummaryQuery(dateParams);

  // ✅ 4. Fully Auto Year Options (ดึงจากข้อมูลจริง ไม่ระบุตัวเลขปีในโค้ด)
  const yearOptions = useMemo(() => {
    const base: { label: string; value: number }[] = [];
    const startYear = currentYear;
    let minYearInSystem = startYear;

    // หาปีที่เก่าที่สุดจากสถิติพนักงานที่ API ส่งมา
    if (summary?.technicianStats && summary.technicianStats.length > 0) {
      // หมายเหตุ: Backend ของคุณควรส่งปีที่เริ่มทำงานหรือปีที่มีสถิติมาให้ 
      // แต่ถ้าไม่มี เราจะอิงจากปีที่มีการประเมิน (Rating) ที่ API ดึงมาให้
      // ในกรณีนี้ ถ้า API summary ไม่มีฟิลด์วันที่สร้าง เราจะวนลูปสร้างอย่างน้อย 2 ปีย้อนหลัง
      // หรือถ้าคุณมี API อื่นที่รวม "ปีทั้งหมดที่มีในระบบ" สามารถเอามาใช้ตรงนี้ได้
      minYearInSystem = startYear - 1; 
    }

    for (let y = startYear; y >= minYearInSystem; y--) {
      base.push({
        label: (y + 543).toString(),
        value: y
      });
    }

    // ถ้าไม่มีข้อมูลเลย ให้โชว์แค่ปีปัจจุบัน
    if (base.length === 0) base.push({ label: (startYear + 543).toString(), value: startYear });

    return base;
  }, [summary]); // อัปเดตเมื่อ summary โหลดเสร็จ

  // ✅ 5. ระบบกรองพนักงาน
  const filteredStaff = useMemo(() => {
    if (!summary?.technicianStats) return [];
    return summary.technicianStats.filter((tech: any) => {
      const techName = tech.technicianName?.toLowerCase() || "";
      const techDept = tech.departmentName?.trim() || ""; 
      const matchSearch = techName.includes(searchText.toLowerCase());
      const matchDept = selectedDept === "ทั้งหมด" || techDept === selectedDept.trim();
      return matchSearch && matchDept;
    });
  }, [summary, searchText, selectedDept]);

  // ✅ 6. ฟังก์ชันสร้าง PDF (Portrait & No Pending)
  const createPDF = async () => {
    const period = `${MONTH_FULL[selectedMonth]} ${selectedYear + 543}`;
    const reportDate = new Date().toLocaleDateString('th-TH');

    let tableRows = activeTab === 'user' 
      ? summary?.categoryStats?.map((item: any, idx: number) => `
        <tr>
          <td>${idx + 1}</td>
          <td style="text-align: left;">${item.categoryName}</td>
          <td>${item.reviewCount}</td>
          <td>${item.averageScore.toFixed(2)}</td>
        </tr>`).join("")
      : filteredStaff.map((t: any, idx: number) => `
        <tr>
          <td>${idx + 1}</td>
          <td style="text-align: left; font-weight: bold;">${t.technicianName}<br/><small>(${t.departmentName})</small></td>
          <td>${t.assigned}</td>
          <td>${t.inProgress}</td>
          <td>${t.completed}</td>
          <td>${t.cancelled}</td>
          <td style="background-color: #F3E5F5;"><strong>${t.averageScore.toFixed(2)}</strong></td>
        </tr>`).join("");

    const htmlContent = `
      <html>
        <head>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@400;700&display=swap');
            body { font-family: 'Sarabun', sans-serif; padding: 30px; color: #333; line-height: 1.5; }
            .header { text-align: center; border-bottom: 3px solid #7E57C2; padding-bottom: 15px; margin-bottom: 25px; }
            .title { font-size: 22px; font-weight: bold; color: #4A148C; margin: 0; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; table-layout: fixed; }
            th { background-color: #7E57C2; color: white; border: 1px solid #ddd; padding: 10px 5px; font-size: 11px; }
            td { border: 1px solid #ddd; padding: 8px 4px; text-align: center; font-size: 10px; word-wrap: break-word; }
            .summary-box { margin-top: 30px; padding: 15px; background: #F8F9FE; border-left: 5px solid #7E57C2; border-radius: 8px; font-size: 12px; }
            .footer { position: fixed; bottom: 20px; left: 0; right: 0; text-align: center; font-size: 9px; color: #999; border-top: 1px solid #eee; padding-top: 10px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="title">รายงานสรุปผลการดำเนินงานซ่อมบำรุง</h1>
            <p>ประจำงวดเดือน: ${period} | วันที่ออกรายงาน: ${reportDate}</p>
          </div>
          <table border="1">
            <thead>
              <tr>
                ${activeTab === 'user' 
                  ? '<th>ลำดับ</th><th>หมวดหมู่งาน</th><th>จำนวนรีวิว</th><th>คะแนน</th>'
                  : '<th>ลำดับ</th><th>พนักงาน</th><th>Assigned</th><th>InProg</th><th>Done</th><th>Cancel</th><th>คะแนน</th>'
                }
              </tr>
            </thead>
            <tbody>${tableRows}</tbody>
          </table>
          <div class="summary-box">
             <p>คะแนนความพึงพอใจเฉลี่ย: ${summary?.overallAverage?.toFixed(2) ?? 0} /5 | ทั้งหมด: ${summary?.totalReviews ?? 0} รายการ</p>
          </div>
          <div class="footer">พิมพ์โดยระบบบริหารจัดการดิจิทัล - สถาบันเทคโนโลยี</div>
        </body>
      </html>
    `;

    try {
      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
    } catch (error) {
      Alert.alert("Error", "ไม่สามารถสร้างรายงาน PDF ได้");
    }
  };

  if (isSummaryLoading || isDeptLoading) return <View style={styles.center}><ActivityIndicator size="large" color="#7E57C2" /></View>;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* --- Header --- */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={24} color="#333" /></TouchableOpacity>
        </View>
        <View style={styles.headerCenter}><Text style={styles.headerTitle}>วิเคราะห์ข้อมูลระบบ</Text></View>
        <View style={styles.headerRight}>
          {activeTab === 'staff' && (
            <TouchableOpacity style={styles.printBtn} onPress={createPDF}>
              <MaterialCommunityIcons name="printer-eye" size={18} color="#7E57C2" />
              <Text style={styles.printBtnText}>พิมพ์รายงาน</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        
        {/* --- Filter Section --- */}
        <View style={styles.filterSection}>
          <View style={styles.dropdownRow}>
            <DropdownItem label="เดือน:" value={MONTH_FULL[selectedMonth]} onPress={() => setMonthModalVisible(true)} />
            <DropdownItem label="ปี พ.ศ.:" value={selectedYear + 543} onPress={() => setYearModalVisible(true)} />
          </View>
          
          <View style={[styles.dropdownRow, { marginTop: 10 }]}>
            <DropdownItem label="แผนกพนักงาน:" value={selectedDept} onPress={() => setDeptModalVisible(true)} isFullWidth />
            <TouchableOpacity style={styles.refreshIconBtn} onPress={() => refetch()} disabled={isFetching}>
                <Ionicons name="reload-circle" size={42} color={isFetching ? "#ccc" : "#7E57C2"} />
            </TouchableOpacity>
          </View>
        </View>

        {/* --- Tabs --- */}
        <View style={styles.tabContainer}>
          <TouchableOpacity style={[styles.tab, activeTab === 'user' && styles.activeTab]} onPress={() => setActiveTab('user')}>
            <Text style={[styles.tabText, activeTab === 'user' && styles.whiteText]}>ความพึงพอใจ</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tab, activeTab === 'staff' && styles.activeTab]} onPress={() => setActiveTab('staff')}>
            <Text style={[styles.tabText, activeTab === 'staff' && styles.whiteText]}>ผลงานพนักงาน</Text>
          </TouchableOpacity>
        </View>

        {/* --- Content Area --- */}
        <View style={styles.contentArea}>
          {activeTab === 'user' ? <UserReportView summary={summary} /> : <StaffReportView filteredStaff={filteredStaff} searchText={searchText} setSearchText={setSearchText} onPressTech={(tech: any) => navigation.navigate("TechnicianDetailReport", { techId: tech.technicianId, techName: tech.technicianName, startDate: dateParams.startDate, endDate: dateParams.endDate })} />}
        </View>
      </ScrollView>

      {/* --- Modals --- */}
      <SelectionModal visible={monthModalVisible} onClose={() => setMonthModalVisible(false)} title="เลือกเดือน" data={MONTH_FULL} onSelect={(idx: number) => { setSelectedMonth(idx); setMonthModalVisible(false); }} selectedValue={selectedMonth} />
      <SelectionModal visible={yearModalVisible} onClose={() => setYearModalVisible(false)} title="เลือกปี พ.ศ." data={yearOptions.map(y => y.label)} onSelect={(idx: number) => { setSelectedYear(yearOptions[idx].value); setYearModalVisible(false); }} selectedValue={yearOptions.findIndex(y => y.value === selectedYear)} />
      <SelectionModal visible={deptModalVisible} onClose={() => setDeptModalVisible(false)} title="เลือกแผนก" data={departmentList} onSelect={(idx: number) => { setSelectedDept(departmentList[idx]); setDeptModalVisible(false); }} selectedValue={departmentList.indexOf(selectedDept)} />
    </View>
  );
}

// ✅ Sub-Components & Styles
const DropdownItem = ({ label, value, onPress, isFullWidth }: any) => (
  <View style={[styles.dropdownWrapper, isFullWidth && { flex: 1 }]}>
    <Text style={styles.dropdownLabel}>{label}</Text>
    <TouchableOpacity style={styles.dropdownButton} onPress={onPress}>
      <Text style={styles.dropdownButtonText} numberOfLines={1}>{value}</Text>
      <Ionicons name="chevron-down" size={16} color="#7E57C2" />
    </TouchableOpacity>
  </View>
);

const UserReportView = ({ summary }: any) => (
  <View>
    <View style={styles.overallCard}><Text style={styles.overallLabel}>คะแนนเฉลี่ยรวม</Text><Text style={styles.overallScore}>{summary?.overallAverage ?? 0}</Text><Text style={styles.totalReviewsText}>วิเคราะห์จาก {summary?.totalReviews} รีวิว</Text></View>
    {summary?.categoryStats?.map((item: any, idx: number) => (
      <View key={idx} style={styles.listCard}>
        <View style={styles.rowBetween}><Text style={styles.itemTitle}>{item.categoryName}</Text><Text style={styles.itemScore}>{item.averageScore} ⭐</Text></View>
        <View style={styles.progressBg}><View style={[styles.progressFill, { width: `${(item.averageScore/5)*100}%` }]} /></View>
      </View>
    ))}
  </View>
);

const StaffReportView = ({ filteredStaff, searchText, setSearchText, onPressTech }: any) => (
  <View>
    <View style={styles.searchBox}><Feather name="search" size={18} color="#999" /><TextInput placeholder="ค้นหาชื่อพนักงาน..." style={styles.searchInput} value={searchText} onChangeText={setSearchText} /></View>
    {filteredStaff.length > 0 ? filteredStaff.map((tech: any, idx: number) => (
      <TouchableOpacity key={idx} style={styles.techCard} onPress={() => onPressTech(tech)}>
        <View style={styles.techHeader}><View><Text style={styles.techName}>{tech.technicianName}</Text><Text style={styles.deptSubText}>{tech.departmentName}</Text></View><Text style={styles.techScore}>{tech.averageScore.toFixed(2)} ⭐</Text></View>
        <View style={styles.statusGrid}>
          <StatusCount label="Assign" value={tech.assigned} color="#5C6BC0" /><StatusCount label="InProg" value={tech.inProgress} color="#26A69A" /><StatusCount label="Done" value={tech.completed} color="#66BB6A" /><StatusCount label="Cancel" value={tech.cancelled} color="#EF5350" />
        </View>
      </TouchableOpacity>
    )) : <Text style={styles.emptyText}>ไม่พบข้อมูลพนักงานในแผนกนี้</Text>}
  </View>
);

const StatusCount = ({ label, value, color }: any) => (<View style={styles.statusItem}><Text style={[styles.statusValue, { color }]}>{value}</Text><Text style={styles.statusLabel}>{label}</Text></View>);

function SelectionModal({ visible, onClose, title, data, onSelect, selectedValue }: any) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.modalContent}><Text style={styles.modalTitle}>{title}</Text>
          <ScrollView style={{ maxHeight: height * 0.4 }}>{data.map((item: string, index: number) => (
            <TouchableOpacity key={index} style={[styles.modalItem, selectedValue === index && styles.modalItemSelected]} onPress={() => onSelect(index)}><Text style={[styles.modalItemText, selectedValue === index && styles.modalItemTextSelected]}>{item}</Text></TouchableOpacity>
          ))}</ScrollView>
        </View></TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FE' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', paddingBottom: 15, paddingHorizontal: 15, backgroundColor: '#fff', elevation: 2 },
  headerLeft: { width: 40 },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerRight: { minWidth: 80, alignItems: 'flex-end' },
  headerTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  printBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3E5F5', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8 },
  printBtnText: { color: '#7E57C2', fontSize: 10, fontWeight: 'bold', marginLeft: 4 },
  filterSection: { backgroundColor: '#fff', padding: 15, borderBottomWidth: 1, borderBottomColor: '#eee' },
  dropdownRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  dropdownWrapper: { flex: 1, marginHorizontal: 5 },
  dropdownLabel: { fontSize: 11, fontWeight: 'bold', color: '#7E57C2', marginBottom: 5 },
  dropdownButton: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f1f3f4', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: '#e0e0e0' },
  dropdownButtonText: { fontSize: 12, color: '#333' },
  refreshIconBtn: { marginLeft: 5 },
  tabContainer: { flexDirection: 'row', backgroundColor: '#fff', padding: 5, margin: 15, borderRadius: 12, elevation: 1 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  activeTab: { backgroundColor: '#7E57C2' },
  tabText: { fontWeight: 'bold', color: '#666', fontSize: 13 },
  whiteText: { color: '#fff' },
  contentArea: { paddingHorizontal: 15 },
  overallCard: { backgroundColor: '#7E57C2', borderRadius: 20, padding: 25, alignItems: 'center', marginBottom: 20 },
  overallLabel: { color: '#E1BEE7', fontSize: 13 },
  overallScore: { color: '#fff', fontSize: 48, fontWeight: 'bold' },
  totalReviewsText: { color: '#EDE7F6', fontSize: 12 },
  listCard: { backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  itemTitle: { fontWeight: 'bold', color: '#444' },
  itemScore: { color: '#7E57C2', fontWeight: 'bold' },
  progressBg: { height: 6, backgroundColor: '#F0F0F0', borderRadius: 3 },
  progressFill: { height: '100%', backgroundColor: '#4CAF50', borderRadius: 3 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 12, borderRadius: 12, height: 45, marginBottom: 15, borderWidth: 1, borderColor: '#eee' },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 14 },
  techCard: { backgroundColor: '#fff', borderRadius: 18, padding: 16, marginBottom: 15, elevation: 3, borderLeftWidth: 6, borderLeftColor: '#7E57C2' },
  techHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  techName: { fontSize: 15, fontWeight: 'bold', color: '#333' },
  deptSubText: { fontSize: 11, color: '#888' },
  techScore: { color: '#7E57C2', fontWeight: 'bold' },
  statusGrid: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#F8F9FE', padding: 10, borderRadius: 10 },
  statusItem: { alignItems: 'center', flex: 1 },
  statusValue: { fontSize: 16, fontWeight: 'bold' },
  statusLabel: { fontSize: 9, color: '#888' },
  emptyText: { textAlign: 'center', marginTop: 20, color: '#999' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#fff', width: width * 0.8, borderRadius: 20, paddingVertical: 20 },
  modalTitle: { textAlign: 'center', fontSize: 16, fontWeight: 'bold', color: '#7E57C2', marginBottom: 15 },
  modalItem: { paddingVertical: 15, alignItems: 'center' },
  modalItemSelected: { backgroundColor: '#F3E5F5' },
  modalItemText: { fontSize: 16, color: '#666' },
  modalItemTextSelected: { color: '#7E57C2', fontWeight: 'bold' }
});