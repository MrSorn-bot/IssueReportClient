import React, { useState, useEffect } from 'react';
import { 
    View, Text, TextInput, TouchableOpacity, StyleSheet, 
    Image, ScrollView, Alert, ActivityIndicator 
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { COLORS } from '../../common';
import { baseUrlAPI } from '../../common/SD';

// API
import { useCreateUpdateMutation, useEditUpdateMutation } from '../../redux/apis/issueUpdateApi'; 

export default function IssueUpdateScreen() {
    const navigation = useNavigation();
    const route = useRoute<any>();
    
    const { issueId, currentStatus, mode = 'CREATE', updateItem } = route.params;

    const userInfo = useSelector((state: RootState) => state.userAuthStore);
    // ตรวจสอบว่า userId เก็บอยู่ใน field ไหน (id หรือ nameid)
    const userId = userInfo?.id || userInfo?.nameid;

    // --- State ---
    // ✅ แก้ไข 1: เปลี่ยนชื่อ state จาก description เป็น comment
    const [comment, setComment] = useState('');
    
    const [newStatus] = useState(currentStatus || 'InProgress'); 
    const [image, setImage] = useState<string | null>(null); 
    const [oldImageUrl, setOldImageUrl] = useState<string | null>(null); 

    // --- API Mutations ---
    const [createUpdate, { isLoading: isCreating }] = useCreateUpdateMutation();
    const [editUpdate, { isLoading: isEditing }] = useEditUpdateMutation();

    // Init Data for Edit Mode
    useEffect(() => {
        if (mode === 'EDIT' && updateItem) {
            // ✅ แก้ไข 2: ใช้ updateItem.comment แทน description
            setComment(updateItem.comment);
            
            if (updateItem.imagePath) {
                 const url = updateItem.imagePath.startsWith('http') 
                    ? updateItem.imagePath 
                    : `${baseUrlAPI}${updateItem.imagePath}`;
                 setOldImageUrl(url);
            }
        }
    }, [mode, updateItem]);

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images', 'videos'],
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
            setOldImageUrl(null); 
        }
    };

    const handleSubmit = async () => {
        // ✅ แก้ไข 3: เช็คค่า comment
        if (!comment) {
            Alert.alert("แจ้งเตือน", "กรุณาระบุรายละเอียด");
            return;
        }

        try {
            if (mode === 'CREATE') {
                // === Logic สร้างใหม่ ===
                const payload: any = {
                    issueId: issueId,
                    // userId: userId, // Backend อาจจะดึงจาก Token เอง ไม่ต้องส่งไป
                    comment: comment, // ✅ แก้ไข 4: ส่ง comment ไป
                    newStatus: newStatus, 
                };
                if (image) payload.image = { uri: image };

                await createUpdate(payload).unwrap();
                Alert.alert("สำเร็จ", "เพิ่มบันทึกเรียบร้อย");

            } else {
                // === Logic แก้ไข ===
                const payload: any = {
                    id: updateItem.id, 
                    comment: comment, // ✅ แก้ไข 5: ส่ง comment ไป
                };
                if (image) payload.newImage = { uri: image };

                await editUpdate(payload).unwrap();
                Alert.alert("สำเร็จ", "แก้ไขข้อมูลเรียบร้อย");
            }

            navigation.goBack(); 

        } catch (error) {
            console.error("Error:", error);
            Alert.alert("Error", "ทำรายการไม่สำเร็จ");
        }
    };

    const isLoading = isCreating || isEditing;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={{padding: 10}}>
                    <Ionicons name="close" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>
                    {mode === 'EDIT' ? 'แก้ไขบันทึก' : 'เพิ่มบันทึกความคืบหน้า'}
                </Text>
                <TouchableOpacity onPress={handleSubmit} disabled={isLoading} style={{padding: 10}}>
                    {isLoading ? <ActivityIndicator color={COLORS.primary}/> : <Text style={styles.saveText}>บันทึก</Text>}
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ padding: 20 }}>
                
                <Text style={styles.label}>รายละเอียด:</Text>
                <TextInput
                    style={styles.textArea}
                    placeholder="รายละเอียดการดำเนินงาน..."
                    multiline
                    numberOfLines={6}
                    textAlignVertical="top"
                    // ✅ แก้ไข 6: bind กับ state comment
                    value={comment}
                    onChangeText={setComment}
                />

                <Text style={styles.label}>รูปภาพ:</Text>
                <TouchableOpacity style={styles.uploadBox} onPress={pickImage}>
                    {image ? (
                        <Image source={{ uri: image }} style={styles.previewImage} />
                    ) : oldImageUrl ? (
                        <Image source={{ uri: oldImageUrl }} style={styles.previewImage} />
                    ) : (
                        <View style={{alignItems:'center'}}>
                            <MaterialIcons name="add-a-photo" size={32} color="#999" />
                            <Text style={{color:'#999', marginTop:5}}>
                                {mode === 'EDIT' ? 'เปลี่ยนรูปภาพ' : 'เพิ่มรูปภาพ'}
                            </Text>
                        </View>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    // ... (styles เดิม ไม่ต้องแก้)
    container: { flex: 1, backgroundColor: '#fff' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 15, paddingTop: 50, paddingBottom: 15, borderBottomWidth: 1, borderColor: '#eee' },
    headerTitle: { fontSize: 18, fontWeight: 'bold' },
    saveText: { fontSize: 16, fontWeight: 'bold', color: COLORS.primary },
    label: { fontSize: 14, fontWeight: 'bold', color: '#333', marginTop: 15, marginBottom: 5 },
    textArea: { borderColor: '#ccc', borderWidth: 1, borderRadius: 8, padding: 12, fontSize: 16, minHeight: 120 },
    uploadBox: { height: 200, borderWidth: 1, borderColor: '#ccc', borderStyle: 'dashed', borderRadius: 8, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fafafa', marginTop: 5 },
    previewImage: { width: '100%', height: '100%', borderRadius: 8, resizeMode: 'cover' },
});