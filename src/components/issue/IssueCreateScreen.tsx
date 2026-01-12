import React, { useState, useEffect } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, Image, 
  ScrollView, ActivityIndicator, Alert, Platform, Modal, FlatList, StyleSheet 
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';

// Styles & API (ตรวจสอบ path ให้ถูกต้องตามโปรเจกต์ของคุณ)
import styles from '../../screen/Issue/IssueScreen.style'; 
import { baseUrlAPI } from '../../common/SD';

// 1. Import Issue APIs
import { 
  useCreateIssueMutation, 
  useUpdateIssueByUserMutation, 
  useGetIssueByIdQuery
} from '../../redux/apis/issueApi';

// 2. Import Category & Location APIs
import { useGetIssueCategoriesQuery } from '../../redux/apis/issueCategoryApi';
import { useGetLocationsQuery } from '../../redux/apis/locationApi';

// ==========================================
// Custom Dropdown Component
// ==========================================
const CustomDropdown = ({ label, value, items, onSelect, placeholder, isLoading }: any) => {
  const [visible, setVisible] = useState(false);
  
  // Helper function เพื่อดึงชื่อ (รองรับทั้ง name และ categoryName)
  const getItemName = (item: any) => item?.name || item?.categoryName || '';

  const selectedItem = items?.find((i: any) => i.id === value);
  const displayName = selectedItem ? getItemName(selectedItem) : placeholder;

  return (
    <View style={{ marginBottom: 15, flex: 1 }}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity 
        style={localStyles.dropdownBox} 
        onPress={() => !isLoading && setVisible(true)}
      >
        {isLoading ? (
            <ActivityIndicator size="small" color="#007AFF" />
        ) : (
            <>
                <Text style={{ color: selectedItem ? '#000' : '#888', flex: 1 }} numberOfLines={1}>
                  {displayName}
                </Text>
                <Ionicons name="chevron-down" size={20} color="#666" />
            </>
        )}
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="fade">
        <TouchableOpacity 
          style={localStyles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setVisible(false)}
        >
          <View style={localStyles.modalContent}>
            <Text style={localStyles.modalTitle}>เลือก{label}</Text>
            <FlatList
              data={items}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={localStyles.modalItem}
                  onPress={() => {
                    onSelect(item.id);
                    setVisible(false);
                  }}
                >
                  <Text style={[
                      localStyles.itemText, 
                      item.id === value && localStyles.selectedText
                  ]}>
                    {getItemName(item)}
                  </Text>
                  {item.id === value && <Ionicons name="checkmark" size={20} color="#007AFF" />}
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

// ==========================================
// Main Screen Logic
// ==========================================
export default function IssueCreateScreen({ navigation, route }: any) {
  const issueId = route.params?.issueId;
  const isEditMode = !!issueId;

  // --- API Hooks ---
  const [createIssue, { isLoading: isCreating }] = useCreateIssueMutation();
  const [updateIssue, { isLoading: isUpdating }] = useUpdateIssueByUserMutation();
  
  // ดึงข้อมูลเดิมมาโชว์ (เฉพาะตอนแก้ไข)
  const { data: issueData, isLoading: isLoadingData } = useGetIssueByIdQuery(issueId, { skip: !isEditMode });
  
  // ดึงข้อมูล Dropdown
  const { data: categoriesResponse, isLoading: loadingCat } = useGetIssueCategoriesQuery();
  const { data: locationsResponse, isLoading: loadingLoc } = useGetLocationsQuery();

  // --- State ---
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [locationId, setLocationId] = useState<number | null>(null);
  const [image, setImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [oldImagePath, setOldImagePath] = useState<string | null>(null);

  // --- Effect: Set Data for Edit ---
  useEffect(() => {
    if (isEditMode && issueData?.result) {
      const issue = issueData.result;
      setTitle(issue.title);
      setDescription(issue.description);
      setCategoryId(issue.categoryId);
      setLocationId(issue.locationId);
      setOldImagePath(issue.imagePath);
      navigation.setOptions({ title: 'แก้ไขแจ้งซ่อม' });
    } else {
      navigation.setOptions({ title: 'แจ้งซ่อมใหม่' });
    }
  }, [issueData, isEditMode]);

  // --- Functions ---
  const pickImage = async () => {
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') return Alert.alert('Permission needed', 'ต้องการสิทธิ์เข้าถึงรูปภาพ');
    }
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, aspect: [4, 3], quality: 0.7,
    });
    if (!result.canceled) setImage(result.assets[0]);
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim() || !categoryId || !locationId) {
      Alert.alert('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    try {
      const formData = new FormData();
      if (isEditMode) formData.append('Id', issueId.toString());

      formData.append('Title', title);
      formData.append('Description', description);
      formData.append('CategoryId', categoryId.toString());
      formData.append('LocationId', locationId.toString());

      if (image) {
        const filename = image.uri.split('/').pop();
        const match = /\.(\w+)$/.exec(filename || '');
        const type = match ? `image/${match[1]}` : `image/jpeg`;
        formData.append('Image', { uri: image.uri, name: filename || 'issue.jpg', type: type } as any);
      }

      if (isEditMode) {
        await updateIssue(formData).unwrap();
        Alert.alert('สำเร็จ', 'แก้ไขข้อมูลเรียบร้อย', [{ text: 'ตกลง', onPress: () => navigation.goBack() }]);
      } else {
        await createIssue(formData).unwrap();
        Alert.alert('สำเร็จ', 'แจ้งปัญหาเรียบร้อย', [{ text: 'ตกลง', onPress: () => navigation.goBack() }]);
      }
    } catch (error: any) {
      console.error(error);
      Alert.alert('Error', error?.data?.message || 'เกิดข้อผิดพลาด');
    }
  };

  // ✅ ฟังก์ชันปุ่ม "ยกเลิก" (ย้อนกลับโดยไม่บันทึก)
  const handleCancelEdit = () => {
    Alert.alert(
      'ยกเลิกการแก้ไข', 
      'ข้อมูลที่คุณแก้ไขจะไม่ถูกบันทึก ต้องการออกหรือไม่?', 
      [
        { text: 'แก้ไขต่อ', style: 'cancel' },
        { 
          text: 'ทิ้งการแก้ไข', 
          style: 'destructive', 
          onPress: () => navigation.goBack() // กลับหน้าเดิม
        }
      ]
    );
  };

  const isWorking = isCreating || isUpdating;

  if (isEditMode && isLoadingData) return <ActivityIndicator size="large" style={{ marginTop: 50 }} />;

  return (
    <ScrollView style={styles.reportContainer} contentContainerStyle={{ paddingBottom: 40 }}>
      
      <Text style={styles.label}>หัวข้อปัญหา <Text style={styles.required}>*</Text></Text>
      <TextInput style={styles.input} placeholder="ระบุหัวข้อปัญหา" value={title} onChangeText={setTitle} />

      <Text style={styles.label}>รายละเอียด <Text style={styles.required}>*</Text></Text>
      <TextInput style={[styles.input, styles.textArea]} placeholder="รายละเอียดเพิ่มเติม..." value={description} onChangeText={setDescription} multiline numberOfLines={4} textAlignVertical="top" />

      {/* --- Dropdowns --- */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        
        {/* Dropdown หมวดหมู่ */}
        <CustomDropdown 
          label="หมวดหมู่" 
          items={categoriesResponse?.result || []}
          value={categoryId} 
          onSelect={setCategoryId}
          placeholder="เลือกหมวดหมู่"
          isLoading={loadingCat}
        />
        
        <View style={{ width: 15 }} />
        
        {/* Dropdown สถานที่ */}
        <CustomDropdown 
          label="สถานที่" 
          items={locationsResponse?.result || []} 
          value={locationId} 
          onSelect={setLocationId}
          placeholder="เลือกสถานที่"
          isLoading={loadingLoc}
        />
      </View>

      {/* Image Section */}
      <Text style={styles.label}>รูปภาพประกอบ</Text>
      <TouchableOpacity style={styles.imagePickerBtn} onPress={pickImage}>
        {image ? (
          <Image source={{ uri: image.uri }} style={styles.previewImage} />
        ) : isEditMode && oldImagePath ? (
          <Image source={{ uri: `${baseUrlAPI.replace('/api', '')}/${oldImagePath}` }} style={styles.previewImage} />
        ) : (
          <View style={styles.placeholder}>
            <Ionicons name="camera-outline" size={40} color="#888" />
            <Text style={styles.placeholderText}>แตะเพื่อเลือกรูปภาพ</Text>
          </View>
        )}
      </TouchableOpacity>
      
      {image && (
        <TouchableOpacity onPress={() => setImage(null)} style={styles.removeImageBtn}>
          <Text style={styles.removeImageText}>ยกเลิกรูปที่เลือก</Text>
        </TouchableOpacity>
      )}

      {/* Submit Button */}
      <TouchableOpacity style={[styles.submitBtn, isWorking && styles.disabledBtn]} onPress={handleSubmit} disabled={isWorking}>
        {isWorking ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>{isEditMode ? 'บันทึกการแก้ไข' : 'แจ้งซ่อม'}</Text>}
      </TouchableOpacity>

      {/* ✅ ปุ่มยกเลิก (Cancel Edit) */}
      {isEditMode && (
        <TouchableOpacity 
          style={[localStyles.cancelBtn, isWorking && styles.disabledBtn]} 
          onPress={handleCancelEdit} 
          disabled={isWorking}
        >
          <Text style={localStyles.cancelBtnText}>ยกเลิก</Text>
        </TouchableOpacity>
      )}

    </ScrollView>
  );
}

const localStyles = StyleSheet.create({
  dropdownBox: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, backgroundColor: '#f9f9f9', flexDirection: 'row', alignItems: 'center', height: 50 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 10, padding: 20, maxHeight: '60%' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  modalItem: { paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#eee', flexDirection: 'row', justifyContent: 'space-between' },
  itemText: { fontSize: 16, color: '#333' },
  selectedText: { color: '#007AFF', fontWeight: 'bold' },
  
  // ✅ สไตล์ปุ่มยกเลิก (สีเทา ดูไม่อันตราย)
  cancelBtn: { 
    marginTop: 15, 
    padding: 15, 
    borderRadius: 10, 
    borderWidth: 1, 
    borderColor: '#999', 
    backgroundColor: '#fff', 
    alignItems: 'center' 
  },
  cancelBtnText: { 
    color: '#666', 
    fontSize: 16, 
    fontWeight: 'bold' 
  }
});