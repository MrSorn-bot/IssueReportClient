import React, { useState, useEffect } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, Image, 
  ScrollView, ActivityIndicator, Alert, Platform, Modal, FlatList, StyleSheet 
} from 'react-native';
import * as ImagePicker from 'expo-image-picker'; 
import { Ionicons } from '@expo/vector-icons';

// Styles & API
import styles from '../../screen/Issue/IssueScreen.style'; 
import { baseUrlAPI } from '../../common/SD';
import { 
  useCreateIssueMutation, 
  useUpdateIssueByUserMutation, 
  useGetIssueByIdQuery
} from '../../redux/apis/issueApi';
import { useGetIssueCategoriesQuery } from '../../redux/apis/issueCategoryApi';
import { useGetLocationsQuery } from '../../redux/apis/locationApi';

// ---------------------------------------------------------
// Custom Dropdown Component
// ---------------------------------------------------------
const CustomDropdown = ({ label, value, items, onSelect, placeholder, isLoading }: any) => {
  const [visible, setVisible] = useState(false);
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
        {isLoading ? <ActivityIndicator size="small" color="#007AFF" /> : (
            <>
                <Text style={{ color: selectedItem ? '#000' : '#888', flex: 1 }} numberOfLines={1}>{displayName}</Text>
                <Ionicons name="chevron-down" size={20} color="#666" />
            </>
        )}
      </TouchableOpacity>
      <Modal visible={visible} transparent animationType="fade">
        <TouchableOpacity style={localStyles.modalOverlay} activeOpacity={1} onPress={() => setVisible(false)}>
          <View style={localStyles.modalContent}>
            <Text style={localStyles.modalTitle}>เลือก{label}</Text>
            <FlatList
              data={items}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={localStyles.modalItem}
                  onPress={() => { onSelect(item.id); setVisible(false); }}
                >
                  <Text style={[localStyles.itemText, item.id === value && localStyles.selectedText]}>{getItemName(item)}</Text>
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
  
  const { data: issueData, isLoading: isLoadingData } = useGetIssueByIdQuery(issueId, { skip: !isEditMode });
  const { data: categoriesResponse, isLoading: loadingCat } = useGetIssueCategoriesQuery();
  const { data: locationsResponse, isLoading: loadingLoc } = useGetLocationsQuery();

  // --- State ---
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [locationId, setLocationId] = useState<number | null>(null);
  
  // State พิกัด
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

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

      setLatitude(issue.latitude);
      setLongitude(issue.longitude);

      navigation.setOptions({ title: 'แก้ไขแจ้งซ่อม' });
    } else {
      navigation.setOptions({ title: 'แจ้งซ่อมใหม่' });
    }
  }, [issueData, isEditMode]);

  // --- Image Functions ---
  const openCamera = async () => {
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') return Alert.alert('Permission needed', 'ต้องการสิทธิ์เข้าถึงกล้องถ่ายรูป');
    }
    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [4, 3], quality: 0.7,
    });
    if (!result.canceled) setImage(result.assets[0]);
  };

  const openGallery = async () => {
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') return Alert.alert('Permission needed', 'ต้องการสิทธิ์เข้าถึงอัลบั้มรูป');
    }
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [4, 3], quality: 0.7,
    });
    if (!result.canceled) setImage(result.assets[0]);
  };

  const handleSelectImage = () => {
    Alert.alert('เลือกรูปภาพ', 'กรุณาเลือกแหล่งที่มาของรูปภาพ', [
      { text: 'ถ่ายรูปใหม่', onPress: openCamera },
      { text: 'เลือกจากอัลบั้ม', onPress: openGallery },
      { text: 'ยกเลิก', style: 'cancel' },
    ]);
  };

  // --- Submit Function ---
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

      if (latitude && longitude) {
        formData.append('Latitude', latitude.toString());
        formData.append('Longitude', longitude.toString());
      }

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

  const handleCancelEdit = () => {
    Alert.alert('ยกเลิกการแก้ไข', 'ข้อมูลที่คุณแก้ไขจะไม่ถูกบันทึก ต้องการออกหรือไม่?', [
      { text: 'แก้ไขต่อ', style: 'cancel' },
      { text: 'ทิ้งการแก้ไข', style: 'destructive', onPress: () => navigation.goBack() }
    ]);
  };

  const isWorking = isCreating || isUpdating;
  if (isEditMode && isLoadingData) return <ActivityIndicator size="large" style={{ marginTop: 50 }} />;

  return (
    <ScrollView style={styles.reportContainer} contentContainerStyle={{ paddingBottom: 50 }}>
      
      {/* Title */}
      <Text style={styles.label}>หัวข้อปัญหา <Text style={styles.required}>*</Text></Text>
      <TextInput style={styles.input} placeholder="ระบุหัวข้อปัญหา" value={title} onChangeText={setTitle} />

      {/* Description */}
      <Text style={styles.label}>รายละเอียด <Text style={styles.required}>*</Text></Text>
      <TextInput style={[styles.input, styles.textArea]} placeholder="รายละเอียดเพิ่มเติม..." value={description} onChangeText={setDescription} multiline numberOfLines={4} textAlignVertical="top" />

      {/* Dropdowns Row */}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {/* Category */}
        <View style={{ flex: 1 }}>
           <CustomDropdown label="หมวดหมู่" items={categoriesResponse?.result || []} value={categoryId} onSelect={setCategoryId} placeholder="เลือกหมวดหมู่" isLoading={loadingCat} />
        </View>
        
        {/* Location & Map Button */}
        <View style={{ flex: 1 }}>
            <View style={{flexDirection: 'row', alignItems: 'flex-end', gap: 5}}>
                 {/* Dropdown Location */}
                 <View style={{flex: 1}}>
                    <CustomDropdown 
                        label="สถานที่" 
                        items={locationsResponse?.result || []} 
                        value={locationId} 
                        // ✅ เมื่อเลือกสถานที่ใหม่ ให้ Reset พิกัด (เพื่อให้ User ปักหมุดใหม่ตามตึกใหม่)
                        onSelect={(id: number) => {
                            setLocationId(id);
                            // ถ้าอยากให้ Reset หมุดเมื่อเปลี่ยนตึก เปิด comment บรรทัดล่างครับ
                            // setLatitude(null); setLongitude(null); 
                        }} 
                        placeholder="เลือกสถานที่" 
                        isLoading={loadingLoc} 
                    />
                 </View>

                 {/* ปุ่มเปิดแผนที่เลือกสถานที่ (Location Map Selection) */}
                 <TouchableOpacity 
                    style={localStyles.mapIconBtn}
                    onPress={() => {
                        navigation.navigate('LocationSelectionMapScreen', {
                            onSelect: (selectedId: number) => setLocationId(selectedId)
                        });
                    }}
                 >
                    <Ionicons name="map-sharp" size={24} color="#fff" />
                 </TouchableOpacity>
            </View>
        </View>
      </View>

      {/* ✅✅ Coordinate Picker (ระบุจุดเกิดเหตุ) */}
      <View style={localStyles.coordContainer}>
          <Text style={styles.label}>ระบุจุดเกิดเหตุ (ถ้ามี)</Text>
          
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}>
              <TextInput 
                  style={[styles.input, localStyles.coordInput]} 
                  placeholder="Lat"
                  value={latitude ? latitude.toFixed(6) : ''}
                  editable={false} 
              />
              <TextInput 
                  style={[styles.input, localStyles.coordInput]} 
                  placeholder="Long"
                  value={longitude ? longitude.toFixed(6) : ''}
                  editable={false} 
              />
          </View>

          <TouchableOpacity 
              style={localStyles.pinMapBtn}
              onPress={() => {
                  // ✅ 1. หาข้อมูลของ Location ที่เลือกอยู่
                  const selectedLocation = locationsResponse?.result?.find((l: any) => l.id === locationId);

                  // ✅ 2. เปิดหน้า MapPicker พร้อมส่งข้อมูลไป
                  navigation.navigate("MapPickerScreen", {
                      // พิกัดจุดเกิดเหตุ (ถ้ามีแล้วก็ส่งไป)
                      initialLat: latitude,
                      initialLng: longitude,
                      
                      // ✅ ส่งพิกัดสถานที่หลัก (Reference) ไปด้วย
                      baseLat: selectedLocation?.latitude,
                      baseLng: selectedLocation?.longitude,
                      baseName: selectedLocation?.name,

                      onSelectLocation: (coords: any) => {
                          setLatitude(coords.latitude);
                          setLongitude(coords.longitude);
                      }
                  });
              }}
          >
              <Ionicons name="location" size={20} color="#fff" style={{ marginRight: 8 }} />
              <Text style={{ color: '#fff', fontWeight: 'bold' }}>
                  {latitude ? 'เปลี่ยนตำแหน่ง' : 'ปักหมุดบนแผนที่'}
              </Text>
          </TouchableOpacity>
      </View>

      {/* Image Section */}
      <Text style={styles.label}>รูปภาพประกอบ</Text>
      <TouchableOpacity style={styles.imagePickerBtn} onPress={handleSelectImage}>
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

      {isEditMode && (
        <TouchableOpacity style={[localStyles.cancelBtn, isWorking && styles.disabledBtn]} onPress={handleCancelEdit} disabled={isWorking}>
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
  cancelBtn: { marginTop: 15, padding: 15, borderRadius: 10, borderWidth: 1, borderColor: '#999', backgroundColor: '#fff', alignItems: 'center' },
  cancelBtnText: { color: '#666', fontSize: 16, fontWeight: 'bold' },
  
  mapIconBtn: {
      marginBottom: 15, height: 50, width: 50, backgroundColor: '#007AFF',
      borderRadius: 8, justifyContent: 'center', alignItems: 'center',
  },
  coordContainer: {
      backgroundColor: '#f8f9fa', padding: 15, borderRadius: 10,
      borderWidth: 1, borderColor: '#eee', marginBottom: 20
  },
  coordInput: {
      flex: 1, backgroundColor: '#e9ecef', color: '#495057'
  },
  pinMapBtn: {
      backgroundColor: '#FF9800', padding: 12, borderRadius: 8,
      flexDirection: 'row', justifyContent: 'center', alignItems: 'center'
  }
});