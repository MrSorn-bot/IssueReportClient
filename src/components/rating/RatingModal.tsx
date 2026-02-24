import React, { useState, useEffect } from 'react';
import { 
    View, Text, Modal, StyleSheet, TextInput, 
    TouchableOpacity, ActivityIndicator, Alert, KeyboardAvoidingView, Platform 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StarRating from './StarRating';
import { useCreateRatingMutation } from '../../redux/apis/ratingApi';

interface RatingModalProps {
    visible: boolean;
    onClose: () => void;
    issueId: number;
    onSuccess?: () => void;
}

const THEME = {
  primary: "#6A1B9A",   // ม่วงเข้ม
  secondary: "#9575CD", // ม่วงกลาง
  background: "#F3E5F5",// ม่วงอ่อนพาสเทล
  error: "#EF5350"
};

export default function RatingModal({ visible, onClose, issueId, onSuccess }: RatingModalProps) {
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [createRating, { isLoading }] = useCreateRatingMutation();

    // Reset ข้อมูลเมื่อเปิด Modal ใหม่
    useEffect(() => {
        if (visible) {
            setRating(5);
            setComment('');
        }
    }, [visible]);

    const handleSubmit = async () => {
        if (!issueId) return;
        
        try {
            const payload = {
                issueId: issueId,
                ratingScore: rating,
                comment: comment
            };
            
            // ส่งข้อมูลไปยัง Backend
            await createRating(payload).unwrap();
            
            Alert.alert("บันทึกสำเร็จ", "ขอบคุณสำหรับข้อเสนอแนะของคุณ");
            if (onSuccess) onSuccess();
            onClose();

        } catch (error: any) {
            // แจ้งเตือน Error จาก Backend เช่น "You have already rated this issue."
            const errorMsg = error?.data?.message || "ไม่สามารถบันทึกคะแนนได้ในขณะนี้";
            Alert.alert("แจ้งเตือน", errorMsg);
            onClose(); // ปิด Modal เพื่อป้องกันการกดซ้ำ
        }
    };

    return (
        <Modal visible={visible} transparent animationType="fade">
            <KeyboardAvoidingView 
                behavior={Platform.OS === "ios" ? "padding" : "height"} 
                style={styles.overlay}
            >
                <View style={styles.modalContent}>
                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={styles.title}>ประเมินความพึงพอใจ</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                            <Ionicons name="close" size={24} color="#666" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.body}>
                        <Text style={styles.label}>รหัสงาน: #{issueId}</Text>
                        
                        <View style={styles.starSection}>
                            <StarRating rating={rating} onRatingChange={setRating} />
                            <Text style={styles.ratingText}>
                                {rating === 5 ? "ยอดเยี่ยมมาก" : rating === 4 ? "ดีมาก" : rating === 3 ? "พอใช้" : rating === 2 ? "ควรปรับปรุง" : "แย่มาก"}
                            </Text>
                        </View>

                        <Text style={styles.inputLabel}>ความคิดเห็นเพิ่มเติม:</Text>
                        <TextInput 
                            style={styles.input}
                            placeholder="บอกเราหน่อยว่าช่างทำงานเป็นอย่างไร..."
                            multiline
                            numberOfLines={4}
                            value={comment}
                            onChangeText={setComment}
                            placeholderTextColor="#999"
                        />

                        {/* Action Buttons */}
                        <View style={styles.footer}>
                            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                                <Text style={styles.cancelText}>ไว้ทีหลัง</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={[styles.submitBtn, { opacity: isLoading ? 0.7 : 1 }]} 
                                onPress={handleSubmit}
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={styles.submitText}>ส่งคะแนน</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
    modalContent: { backgroundColor: '#FFF', borderRadius: 24, padding: 24, elevation: 10 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    closeBtn: { padding: 5 },
    title: { fontSize: 20, fontWeight: 'bold', color: THEME.primary },
    body: { width: '100%' },
    label: { fontSize: 14, color: THEME.secondary, marginBottom: 15, fontWeight: '600' },
    starSection: { alignItems: 'center', marginVertical: 10 },
    ratingText: { marginTop: 10, fontSize: 16, color: THEME.primary, fontWeight: 'bold' },
    inputLabel: { fontSize: 14, color: '#555', marginTop: 15, marginBottom: 8 },
    input: {
        backgroundColor: THEME.background,
        borderRadius: 12,
        padding: 15,
        height: 100,
        textAlignVertical: 'top',
        color: '#333',
        fontSize: 15,
        borderWidth: 1,
        borderColor: '#E1BEE7'
    },
    footer: { flexDirection: 'row', gap: 12, marginTop: 25 },
    cancelBtn: { flex: 1, paddingVertical: 14, alignItems: 'center', borderRadius: 12, backgroundColor: '#F5F5F5' },
    cancelText: { color: '#666', fontWeight: 'bold' },
    submitBtn: { flex: 2, backgroundColor: THEME.primary, paddingVertical: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    submitText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 }
});