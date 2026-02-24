import React, { useMemo } from 'react';
import { 
  View, Text, Image, ScrollView, StyleSheet, ActivityIndicator, Dimensions, TouchableOpacity 
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { Ionicons, MaterialIcons, MaterialCommunityIcons } from "@expo/vector-icons";
import { COLORS } from "../../common";
import { baseUrl } from "../../common/SD";

// ✅ API Hooks
import { useGetTechnicianByIdQuery } from "../../redux/apis/technicianApi";
import { useGetRatingSummaryQuery } from "../../redux/apis/ratingApi";
import { RootStackParamList } from "../../navigates/typeRootStack";

const { width } = Dimensions.get('window');

export default function TechnicianDetailReport() {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<RootStackParamList, "TechnicianDetailReport">>();
  
  const { techId, startDate, endDate } = route.params as any;

  const { data: techData, isLoading: isTechLoading } = useGetTechnicianByIdQuery(techId);
  const tech = techData?.result;

  const { data: reportData, isLoading: isReportLoading } = useGetRatingSummaryQuery({
    startDate: startDate,
    endDate: endDate
  });

  const techStats = useMemo(() => {
    return reportData?.technicianStats?.find((t: any) => t.technicianId === techId);
  }, [reportData, techId]);

  // ✅ ปรับปรุงสูตรคำนวณ Success Rate ให้ถูกต้องตามหน้างานจริง
  const successRate = useMemo(() => {
    // งานที่ปิดจบทั้งหมด = สำเร็จ + ยกเลิก
    const totalClosedJobs = (techStats?.completed || 0) + (techStats?.cancelled || 0);
    
    // หากไม่มีงานที่ปิดจบเลย หรือข้อมูลยังไม่มา ให้คืนค่า 0
    if (totalClosedJobs <= 0) return 0;
    
    // คำนวณ (สำเร็จ / งานที่จบทั้งหมด) * 100
    const rate = (techStats.completed / totalClosedJobs) * 100;
    return Math.min(Math.max(rate, 0), 100);
  }, [techStats]);

  if (isTechLoading || isReportLoading) {
    return (
        <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>กำลังดึงข้อมูลรายงาน...</Text>
        </View>
    );
  }

  const profileImage = tech?.imagePath 
    ? { uri: `${baseUrl}${tech.imagePath}` }
    : require("../../Images/profile.jpeg");

  return (
    <View style={styles.container}>
      <SafeAreaView style={{ flex: 1 }}>
        {/* --- Top Bar --- */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>สถิติงานรายบุคคล</Text>
          <View style={{ width: 40 }} /> 
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* --- 1. Profile Section --- */}
          <View style={styles.profileSection}>
            <View style={styles.avatarWrapper}>
                <Image source={profileImage} style={styles.avatar} />
                <View style={[styles.statusDot, { backgroundColor: tech?.currentStatus === "OnDuty" ? "#4CAF50" : "#FF9800" }]} />
            </View>
            <Text style={styles.nameText}>{tech?.firstName} {tech?.lastName}</Text>
            <Text style={styles.positionText}>{tech?.position || "พนักงาน"} • {tech?.departmentName || "ฝ่ายช่าง"}</Text>
            
            <View style={styles.dateRangeBox}>
              <Ionicons name="calendar-outline" size={14} color="#666" />
              <Text style={styles.periodText}>
                 {new Date(startDate).toLocaleDateString('th-TH', { month: 'short', day: 'numeric' })} - {new Date(endDate).toLocaleDateString('th-TH', { month: 'short', day: 'numeric', year: 'numeric' })}
              </Text>
            </View>
          </View>

          {/* --- 2. Stats Grid --- */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>สรุปภาพรวมใบงาน</Text>
          </View>
          
          <View style={styles.statsGrid}>
             <StatBox label="ได้รับมอบหมาย" value={techStats?.assigned ?? 0} color="#5C6BC0" icon="clipboard-list-outline" />
             <StatBox label="ซ่อมสำเร็จ" value={techStats?.completed ?? 0} color="#43A047" icon="check-decagram-outline" />
             <StatBox label="กำลังซ่อม" value={techStats?.inProgress ?? 0} color="#00ACC1" icon="progress-wrench" />
             <StatBox label="คะแนนเฉลี่ย" value={techStats?.averageScore?.toFixed(2) ?? "0.00"} color="#FBC02D" icon="star" isStar />
          </View>

          {/* --- 3. Efficiency Card --- */}
          <View style={styles.efficiencyCard}>
             <Text style={styles.cardHeaderTitle}>วิเคราะห์ประสิทธิภาพ</Text>
             
             <View style={styles.progressContainer}>
                <View style={styles.rowBetween}>
                    <Text style={styles.progressLabel}>อัตราการซ่อมสำเร็จ (เทียบจากงานที่ปิดจบ)</Text>
                    <Text style={[styles.progressValue, { color: successRate >= 80 ? '#43A047' : '#7E57C2' }]}>
                        {successRate.toFixed(1)}%
                    </Text>
                </View>
                <View style={styles.progressBarBg}>
                    <View style={[
                        styles.progressBarFill, 
                        { width: `${successRate}%`, backgroundColor: successRate >= 80 ? '#43A047' : COLORS.primary }
                    ]} />
                </View>
             </View>

             <View style={styles.divider} />

             <View style={styles.perfItem}>
                <View style={styles.iconCircle}>
                    <MaterialIcons name="rate-review" size={20} color={COLORS.primary} />
                </View>
                <Text style={styles.perfLabel}>จำนวนงานที่ได้รับการประเมิน</Text>
                <Text style={styles.perfValueText}>{techStats?.totalJobsReviewed ?? 0} <Text style={styles.unitText}>รีวิว</Text></Text>
             </View>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const StatBox = ({ label, value, color, icon, isStar }: any) => (
  <View style={styles.statBox}>
    <View style={[styles.iconBg, { backgroundColor: color + '15' }]}>
        <MaterialCommunityIcons name={icon} size={22} color={color} />
    </View>
    <Text style={styles.statValue}>{value}{isStar && <Text style={{ fontSize: 14 }}> ⭐</Text>}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F9FE" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: '#F8F9FE' },
  loadingText: { marginTop: 10, color: COLORS.primary, fontWeight: '600' },
  topBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 15, paddingVertical: 10 },
  backButton: { padding: 8, borderRadius: 12, backgroundColor: '#fff', elevation: 1 },
  headerTitle: { fontSize: 17, color: "#333", fontWeight: "700" },
  scrollContent: { paddingHorizontal: 20 },
  profileSection: { alignItems: "center", marginVertical: 20 },
  avatarWrapper: { position: 'relative' },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 4, borderColor: "#fff" },
  statusDot: { position: 'absolute', bottom: 5, right: 5, width: 18, height: 18, borderRadius: 9, borderWidth: 3, borderColor: '#fff' },
  nameText: { fontSize: 22, fontWeight: "bold", color: "#1A1C1E", marginTop: 15 },
  positionText: { fontSize: 14, color: "#6C757D", marginTop: 4 },
  dateRangeBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, marginTop: 15, borderWidth: 1, borderColor: '#EDF1F7' },
  periodText: { fontSize: 12, color: "#666", marginLeft: 6, fontWeight: '500' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 15, marginTop: 10 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#333" },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  statBox: { backgroundColor: '#fff', width: (width - 55) / 2, padding: 18, borderRadius: 24, marginBottom: 15, alignItems: 'flex-start', elevation: 1, borderWidth: 1, borderColor: '#F0F2F5' },
  iconBg: { padding: 8, borderRadius: 12, marginBottom: 12 },
  statValue: { fontSize: 20, fontWeight: '800', color: '#1A1C1E' },
  statLabel: { fontSize: 12, color: '#999', marginTop: 4, fontWeight: '500' },
  efficiencyCard: { backgroundColor: "#fff", borderRadius: 24, padding: 20, elevation: 1, marginTop: 10, borderWidth: 1, borderColor: '#EDF1F7' },
  cardHeaderTitle: { fontSize: 15, fontWeight: '700', color: '#333', marginBottom: 20 },
  progressContainer: { marginBottom: 20 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  progressLabel: { fontSize: 13, color: '#666', fontWeight: '500' },
  progressValue: { fontSize: 15, fontWeight: '700' },
  progressBarBg: { height: 8, backgroundColor: '#F0F2F5', borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 4 },
  divider: { height: 1, backgroundColor: "#F1F3F6", marginVertical: 5 },
  perfItem: { flexDirection: 'row', alignItems: 'center', marginTop: 15 },
  iconCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#F0F5FF', justifyContent: 'center', alignItems: 'center' },
  perfLabel: { flex: 1, fontSize: 14, color: '#555', marginLeft: 12, fontWeight: '500' },
  perfValueText: { fontSize: 18, fontWeight: '700', color: '#1A1C1E' },
  unitText: { fontSize: 12, color: '#999', fontWeight: '400' }
});