import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import React from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { COLORS } from "../../common";
import { baseUrl } from "../../common/SD";

interface technicianModel {
  userId: string;
  firstName: string;
  lastName: string;
  departmentName?: string;
  imagePath?: string;
  position?: string;
  shift?: string;
  currentStatus?: string;
}

// ✅ 1. ต้องเพิ่ม onPress ลงใน type Props
type Props = {
  item: technicianModel;
  onEdit: (item: technicianModel) => void;
  onDelete: (id: string) => void;
  onPress?: (item: technicianModel) => void; // <--- เพิ่มบรรทัดนี้
};

// ✅ 2. รับ onPress เข้ามาใน Component
export default function TechnicianCard({ item, onEdit, onDelete, onPress }: Props) {
  
  const getStatusColor = (status: string = "OffDuty") => {
    switch (status) {
      case "Available": return COLORS.success;
      case "Busy": return COLORS.warning;
      case "OnLeave": return COLORS.danger;
      default: return COLORS.gray;
    }
  };
  const statusColor = getStatusColor(item.currentStatus);

  const hasImage = item.imagePath && item.imagePath !== "null";
  
  return (
    <TouchableOpacity 
      style={styles.container} 
      onPress={() => onPress && onPress(item)} // ✅ 3. เรียกใช้ onPress
      activeOpacity={0.9}
    >
      <View style={styles.imageContainer}>
        {hasImage ? (
           <Image source={{ uri: `${baseUrl}${item.imagePath}` }} style={styles.avatar} />
        ) : (
           <View style={[styles.avatar, styles.placeholderAvatar]}>
             <MaterialCommunityIcons name="account" size={35} color="#fff" />
           </View>
        )}
        <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
      </View>
      
      <View style={styles.infoContainer}>
        <Text style={styles.name} numberOfLines={1}>
          {item.firstName} {item.lastName}
        </Text>
        
        <Text style={styles.role} numberOfLines={1}>
          {item.position || "Technician"} ({item.shift})
        </Text>
        
        <Text style={styles.deptText}>
          Dept: {item.departmentName || "-"}
        </Text>
      </View>

      <View style={styles.actionContainer}>
        <TouchableOpacity onPress={() => onEdit(item)} style={styles.btnAction}>
          <MaterialCommunityIcons name="pencil-outline" size={22} color={COLORS.primary} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onDelete(item.userId)} style={[styles.btnAction, { marginTop: 10 }]}>
          <MaterialCommunityIcons name="trash-can-outline" size={22} color={COLORS.red} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    padding: 12,
    marginBottom: 10,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  imageContainer: { position: "relative" },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: "#f0f0f0" },
  placeholderAvatar: { backgroundColor: "#ccc", justifyContent: "center", alignItems: "center" },
  statusDot: { position: "absolute", bottom: 0, right: 0, width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: "#fff" },
  infoContainer: { flex: 1, marginLeft: 15 },
  name: { fontSize: 16, fontWeight: "bold", color: "#333" },
  role: { fontSize: 14, color: COLORS.primary, fontWeight: "500" },
  deptText: { fontSize: 12, color: COLORS.gray, marginTop: 2 },
  actionContainer: { paddingLeft: 10, borderLeftWidth: 1, borderLeftColor: "#eee" },
  btnAction: { padding: 5 },
});