import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface IssueCardProps {
  item: any;
  onPress: () => void;       // กดที่การ์ดเพื่อดูรายละเอียด
  onEdit?: () => void;       // ฟังก์ชันกดปุ่มแก้ไข
  onDelete?: () => void;     // ฟังก์ชันกดปุ่มลบ
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Pending': return '#ff9800';   // รอรับเรื่อง
    case 'Assigned': return '#2196f3';  // มอบหมายแล้ว
    case 'InProgress': return '#9c27b0';// กำลังดำเนินงาน
    case 'Completed': return '#4caf50'; // เสร็จสิ้น
    case 'Cancelled': return '#f44336'; // ยกเลิก
    case 'Rejected': return '#d32f2f';  // ปฏิเสธ
    default: return '#757575';
  }
};

const IssueCard: React.FC<IssueCardProps> = ({ item, onPress, onEdit, onDelete }) => {
  // เช็คว่าเป็นสถานะที่อนุญาตให้แก้ไข/ลบ ได้หรือไม่ (เฉพาะ Pending)
  const isEditable = item.status === 'Pending';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      {/* ส่วนหัว: ชื่อเรื่อง + สถานะ */}
      <View style={styles.row}>
        <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
        <View style={[styles.badge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.badgeText}>{item.status}</Text>
        </View>
      </View>
      
      {/* ส่วนรายละเอียด: สถานที่ + วันที่ */}
      <View style={styles.infoRow}>
        <Ionicons name="location-outline" size={14} color="#666" />
        <Text style={styles.subText}>{item.locationName}</Text>
        <Text style={styles.dot}>•</Text>
        <Text style={styles.subText}>{new Date(item.createdAt).toLocaleDateString()}</Text>
      </View>

      {/* --- Action Buttons (แสดงเฉพาะตอน Pending) --- */}
      {isEditable && (
        <View style={styles.actionContainer}>
          <View style={styles.separator} />
          <View style={styles.actionRow}>
            
            {/* ปุ่มแก้ไข */}
            <TouchableOpacity 
              style={[styles.actionBtn, styles.editBtn]} 
              onPress={onEdit}
            >
              <Ionicons name="create-outline" size={18} color="#007AFF" />
              <Text style={styles.editText}>แก้ไข</Text>
            </TouchableOpacity>

            {/* ปุ่มลบ */}
            <TouchableOpacity 
              style={[styles.actionBtn, styles.deleteBtn]} 
              onPress={onDelete}
            >
              <Ionicons name="trash-outline" size={18} color="#FF3B30" />
              <Text style={styles.deleteText}>ลบ</Text>
            </TouchableOpacity>

          </View>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    elevation: 2, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  title: { fontSize: 16, fontWeight: 'bold', color: '#333', flex: 1, marginRight: 10 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  
  infoRow: { flexDirection: 'row', alignItems: 'center', marginTop: 5 },
  subText: { fontSize: 13, color: '#666', marginLeft: 4 },
  dot: { marginHorizontal: 5, color: '#ccc' },

  // Styles สำหรับ Action Buttons
  actionContainer: { marginTop: 12 },
  separator: { height: 1, backgroundColor: '#eee', marginBottom: 8 },
  actionRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  
  actionBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: 6, 
    paddingHorizontal: 12, 
    borderRadius: 20,
    borderWidth: 1,
  },
  
  editBtn: { borderColor: '#007AFF', backgroundColor: '#f0f8ff' },
  editText: { color: '#007AFF', fontSize: 12, fontWeight: 'bold', marginLeft: 4 },

  deleteBtn: { borderColor: '#FF3B30', backgroundColor: '#fff0f0' },
  deleteText: { color: '#FF3B30', fontSize: 12, fontWeight: 'bold', marginLeft: 4 },
});

export default IssueCard;