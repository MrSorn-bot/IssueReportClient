import React from "react";
import { 
  View, Text, Image, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, Linking, Alert 
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { Ionicons, MaterialIcons, FontAwesome5, MaterialCommunityIcons } from "@expo/vector-icons";
import { COLORS } from "../../common";
import { baseUrl } from "../../common/SD";
import { BackBtn } from "../../ui";


// API
import { useGetTechnicianByIdQuery } from "../../redux/apis/technicianApi";
import { RootStackParamList } from "../../navigates/typeRootStack";

export default function TechnicianDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<RootStackParamList, "TechnicianDetailScreen">>();
  
  // รับ ID (userId) จากหน้า List
  const { id } = route.params as any;

  // ดึงข้อมูล
  const { data, isLoading } = useGetTechnicianByIdQuery(id);
  const tech = data?.result;

  // ฟังก์ชันเลือกสีสถานะ
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Available": return "#4CAF50"; // เขียว
      case "Busy": return "#FF9800";      // ส้ม
      case "OnLeave": return "#F44336";   // แดง
      case "OffDuty": return "#9E9E9E";   // เทา
      default: return "#9E9E9E";
    }
  };

  // Helper สำหรับแสดง Info Row
  const InfoRow = ({ icon, label, value, isLink = false }: any) => (
    <View style={styles.infoRow}>
      <View style={styles.iconContainer}>
        {icon}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text 
            style={[styles.infoValue, isLink && styles.linkText]}
            onPress={isLink ? () => Linking.openURL(`mailto:${value}`) : undefined}
        >
            {value || "-"}
        </Text>
      </View>
    </View>
  );

  if (isLoading) {
    return (
        <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
    );
  }

  if (!tech) {
      return (
          <SafeAreaView style={styles.container}>
              <BackBtn onPress={() => navigation.goBack()} />
              <View style={styles.loadingContainer}>
                  <Text>Technician not found.</Text>
              </View>
          </SafeAreaView>
      );
  }

  // รูปภาพ (ถ้ามี path ให้ต่อ baseUrl, ถ้าไม่มีใช้รูป Default)
  const profileImage = tech.imagePath 
    ? { uri: `${baseUrl}${tech.imagePath}` }
    : require("../../Images/profile.jpeg"); // รูป Default ในโปรเจกต์คุณ

  return (
    <View style={styles.container}>
      {/* Header Background */}
      <View style={styles.headerBg} />

      <SafeAreaView style={{ flex: 1 }}>
        {/* Top Bar */}
        <View style={styles.topBar}>
          <BackBtn onPress={() => navigation.goBack()} />
          <Text style={styles.headerTitle}>Technician Profile</Text>
          <TouchableOpacity 
            style={styles.editBtn}
            onPress={() => navigation.navigate("TechnicianUpsertScreen", { id: tech.userId })}
          >
             <FontAwesome5 name="edit" size={18} color="#fff" />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* 1. Profile Section */}
          <View style={styles.profileCard}>
            <Image source={profileImage} style={styles.avatar} />
            <Text style={styles.nameText}>
                {tech.firstName} {tech.lastName}
            </Text>
            <Text style={styles.positionText}>{tech.position}</Text>
            
            {/* Status Badge */}
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(tech.currentStatus) + '20' }]}>
                <View style={[styles.statusDot, { backgroundColor: getStatusColor(tech.currentStatus) }]} />
                <Text style={[styles.statusText, { color: getStatusColor(tech.currentStatus) }]}>
                    {tech.currentStatus || "Unknown"}
                </Text>
            </View>
          </View>

          {/* 2. Work Info Section */}
          <Text style={styles.sectionTitle}>Work Information</Text>
          <View style={styles.infoCard}>
            
            <InfoRow 
                icon={<FontAwesome5 name="building" size={18} color={COLORS.primary} />}
                label="Department"
                value={tech.departmentName} // ต้องมั่นใจว่า Backend Join มาให้ หรือใช้ tech.department?.name
            />
            <View style={styles.divider} />
            
            <InfoRow 
                icon={<MaterialIcons name="work" size={20} color={COLORS.primary} />}
                label="Expertise"
                value={tech.expertise}
            />
            <View style={styles.divider} />

            <InfoRow 
                icon={<Ionicons name="time" size={20} color={COLORS.primary} />}
                label="Shift"
                value={tech.shift}
            />
            <View style={styles.divider} />

            <InfoRow 
                icon={<FontAwesome5 name="calendar-alt" size={18} color={COLORS.primary} />}
                label="Date Hired"
                value={tech.hireDate ? new Date(tech.hireDate).toLocaleDateString("th-TH") : "-"}
            />
          </View>

          {/* 3. Contact Info Section */}
          <Text style={styles.sectionTitle}>Contact Information</Text>
          <View style={styles.infoCard}>
            <InfoRow 
                icon={<MaterialIcons name="email" size={20} color={COLORS.primary} />}
                label="Email"
                value={tech.email}
                isLink
            />
            <View style={styles.divider} />
            
            <InfoRow 
                icon={<FontAwesome5 name="id-card" size={18} color={COLORS.primary} />}
                label="Technician ID"
                value={tech.id} // หรือ tech.technicianId
            />
          </View>
          
          <View style={{height: 30}} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F7FA" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  
  headerBg: {
      position: "absolute", top: 0, left: 0, right: 0, height: 250,
      backgroundColor: COLORS.primary,
      borderBottomLeftRadius: 30, borderBottomRightRadius: 30,
  },
  topBar: {
      flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, marginTop: 10
  },
  headerTitle: { fontSize: 18, color: "#fff", fontWeight: "bold" },
  editBtn: {
      backgroundColor: "rgba(255,255,255,0.2)", padding: 10, borderRadius: 10
  },

  scrollContent: { paddingHorizontal: 20, paddingTop: 20 },

  // Profile Card
  profileCard: {
      backgroundColor: "#fff", borderRadius: 20, padding: 20, alignItems: "center",
      shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, elevation: 5,
      marginBottom: 20
  },
  avatar: {
      width: 100, height: 100, borderRadius: 50, borderWidth: 4, borderColor: "#fff",
      marginTop: -50, marginBottom: 15, backgroundColor: '#ddd'
  },
  nameText: { fontSize: 22, fontWeight: "bold", color: "#333", marginBottom: 5 },
  positionText: { fontSize: 16, color: "#666", marginBottom: 15 },
  statusBadge: {
      flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20
  },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  statusText: { fontSize: 14, fontWeight: "bold" },

  // Info Card
  sectionTitle: { fontSize: 16, fontWeight: "bold", color: "#666", marginBottom: 10, marginLeft: 5 },
  infoCard: {
      backgroundColor: "#fff", borderRadius: 16, padding: 15, marginBottom: 20,
      shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, elevation: 2
  },
  infoRow: { flexDirection: "row", alignItems: "center", paddingVertical: 10 },
  iconContainer: {
      width: 40, height: 40, borderRadius: 10, backgroundColor: "#F0F5FF",
      justifyContent: "center", alignItems: "center", marginRight: 15
  },
  infoLabel: { fontSize: 12, color: "#999", marginBottom: 2 },
  infoValue: { fontSize: 15, color: "#333", fontWeight: "500" },
  linkText: { color: COLORS.primary, textDecorationLine: "underline" },
  divider: { height: 1, backgroundColor: "#f0f0f0", marginLeft: 55 },
});
