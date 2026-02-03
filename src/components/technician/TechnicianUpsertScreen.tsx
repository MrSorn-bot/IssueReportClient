import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Platform,
  Alert
} from "react-native";
import React, { useEffect, useState } from "react";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { Formik } from "formik";
import * as Yup from "yup";
import { Picker } from "@react-native-picker/picker";
import { showMessage } from "react-native-flash-message";
import * as ImagePicker from "expo-image-picker";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import DateTimePicker from '@react-native-community/datetimepicker';

// ✅ Import Dropdown (Searchable)
import { Dropdown } from 'react-native-element-dropdown';

import { BackBtn } from "../../ui";
import { COLORS } from "../../common";
import { baseUrl } from "../../common/SD";

// APIs
import {
  useCreateTechnicianMutation,
  useUpdateTechnicianMutation,
  useGetTechnicianByIdQuery,
  useGetTechniciansQuery, // ✅ 1. เพิ่มเพื่อดึงข้อมูลช่างทั้งหมดมาเช็ค
} from "../../redux/apis/technicianApi";
import { useGetActiveDepartmentsQuery } from "../../redux/apis/departmentApi";
import { useGetUsersQuery } from "../../redux/apis/userApi";
import { RootStackParamList } from "../../navigates/typeRootStack";

// Validation Schema
const validationSchema = Yup.object().shape({
  userId: Yup.string().required("Please select a user"),
  departmentId: Yup.number().required("Select Department").nullable(),
  position: Yup.string().required("Position is required"),
  expertise: Yup.string().required("Expertise is required"),
  shift: Yup.string().required("Shift is required"),
});

export default function TechnicianUpsertScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<RootStackParamList, "TechnicianUpsertScreen">>();
  const userIdParam = route.params?.id;

  // States
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [hireDate, setHireDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isFocus, setIsFocus] = useState(false); // State for Dropdown focus

  // API Hooks
  const [createTechnician, { isLoading: isCreating }] = useCreateTechnicianMutation();
  const [updateTechnician, { isLoading: isUpdating }] = useUpdateTechnicianMutation();
  
  // 1. ดึงข้อมูลช่าง (กรณี Edit)
  const { data: userData, isLoading: isUserLoading } = useGetTechnicianByIdQuery(userIdParam!, { skip: !userIdParam });
  
  // 2. ดึงแผนก (Department)
  const { data: deptData } = useGetActiveDepartmentsQuery(undefined);
  
  // 3. ดึงรายชื่อ User ทั้งหมด (เฉพาะตอน Create)
  const { data: usersData, isLoading: isUsersLoading } = useGetUsersQuery(undefined, { skip: !!userIdParam });

  // ✅ 4. ดึงรายชื่อ Technician ทั้งหมดมาเพื่อเช็คซ้ำ
  const { data: allTechniciansData } = useGetTechniciansQuery(undefined, { skip: !!userIdParam });

  const departments = deptData?.result || [];
  
  // ✅ 5. Logic กรอง User: แสดงเฉพาะคนที่ไม่ใช่ช่าง
  const userOptions = React.useMemo(() => {
    if (!usersData?.result) return [];

    // สร้าง Set ของ userId ที่เป็นช่างอยู่แล้ว
    const existingTechnicianIds = new Set(allTechniciansData?.result?.map((t: any) => t.userId));

    return usersData.result
        .filter((u: any) => !existingTechnicianIds.has(u.id)) // กรองออกถ้าเป็นช่างแล้ว
        .map((u: any) => ({
            label: `${u.email} (${u.firstName || 'No Name'})`,
            value: u.id
        }));
  }, [usersData, allTechniciansData]);

  // Initial Values
  const [initialValues, setInitialValues] = useState({
    userId: userIdParam || "", 
    departmentId: null as number | null,
    position: "",
    expertise: "",
    shift: "08:00-17:00",
    currentStatus: "OffDuty"
  });

  // Effect: Load Data for Edit
  useEffect(() => {
    if (userData?.result) {
      const user = userData.result;
      setInitialValues({
        userId: user.userId,
        departmentId: user.departmentId,
        position: user.position || "",
        expertise: user.expertise || "",
        shift: user.shift || "",
        currentStatus: user.currentStatus || "OffDuty"
      });
      if (user.imagePath) setImageUri(`${baseUrl}${user.imagePath}`);
      if (user.hireDate) setHireDate(new Date(user.hireDate));
    }
  }, [userData]);

  // Handle Pick Image
  const pickImage = async () => {
   let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'], // ใช้แบบใหม่ตาม Expo ล่าสุด
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled) setImageUri(result.assets[0].uri);
  };

  const handleOnSubmit = async (values: any) => {
    try {
      const formData = new FormData();

      // Basic Fields
      formData.append("userId", values.userId);
      formData.append("departmentId", values.departmentId.toString());
      formData.append("position", values.position);
      formData.append("expertise", values.expertise);
      formData.append("shift", values.shift);
      formData.append("hireDate", hireDate.toISOString()); 

      if (userIdParam) {
          formData.append("currentStatus", values.currentStatus);
      }

      // Image Handling
      if (imageUri && !imageUri.startsWith("http")) {
        const fileName = imageUri.split("/").pop();
        const fileType = fileName?.split(".").pop();
        
        formData.append("Image", { 
          uri: imageUri,
          name: fileName,
          type: `image/${fileType}`, // เช่น image/jpeg
        } as any);
      }

      console.log("🚀 Sending FormData:", formData);

      let res: any;
      if (userIdParam) {
        res = await updateTechnician(formData);
      } else {
        res = await createTechnician(formData);
      }

      console.log("📥 API Response:", JSON.stringify(res, null, 2));

      if (res.data && res.data.isSuccess) {
        showMessage({ message: "Save Successfully", type: "success" });
        navigation.goBack();
      } else {
        let errorMsg = "Operation Failed";

        if (res.data && res.data.errorMessages && res.data.errorMessages.length > 0) {
            errorMsg = res.data.errorMessages[0];
        } else if (res.error) {
            if (res.error.data && res.error.data.errorMessages) {
                errorMsg = res.error.data.errorMessages[0];
            } else if (res.error.data && typeof res.error.data === "string") {
                errorMsg = res.error.data;
            } else if (res.error.data && res.error.data.title) {
                errorMsg = res.error.data.title; 
            }
        }

        console.log("❌ Extracted Error:", errorMsg);
        showMessage({ message: errorMsg, type: "danger" });
      }
    } catch (error) {
      console.log("💥 Catch Error:", error);
      showMessage({ message: "Something went wrong", type: "danger" });
    }
  };

  if (isUserLoading) return <ActivityIndicator size="large" color={COLORS.primary} style={{flex:1}} />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>
      <View style={{ paddingHorizontal: 20, marginTop: 10 }}>
        <BackBtn onPress={() => navigation.goBack()} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={styles.title}>{userIdParam ? "Edit Profile" : "Create Profile"}</Text>

        {/* --- Image Picker --- */}
        <View style={{ alignItems: "center", marginBottom: 20 }}>
          <TouchableOpacity onPress={pickImage}>
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.imagePreview} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <MaterialCommunityIcons name="camera-plus" size={40} color={COLORS.gray} />
                <Text style={{color: COLORS.gray}}>Photo</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <Formik
          enableReinitialize
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleOnSubmit}
        >
          {({ handleChange, handleSubmit, values, errors, touched, setFieldValue }) => (
            <View>
              
              {/* --- 1. User Selection (Dropdown) - Only for Create --- */}
              {!userIdParam && (
                 <View style={styles.inputGroup}>
                    <Text style={styles.label}>Select User (Email)</Text>
                    {isUsersLoading ? (
                        <ActivityIndicator size="small" color={COLORS.primary} />
                    ) : (
                        <Dropdown
                            style={[styles.dropdown, isFocus && { borderColor: COLORS.primary }]}
                            placeholderStyle={styles.placeholderStyle}
                            selectedTextStyle={styles.selectedTextStyle}
                            inputSearchStyle={styles.inputSearchStyle}
                            iconStyle={styles.iconStyle}
                            data={userOptions} // ✅ ใช้ข้อมูลที่กรองแล้ว
                            search
                            maxHeight={300}
                            labelField="label"
                            valueField="value"
                            placeholder={!isFocus ? 'Select user by email...' : '...'}
                            searchPlaceholder="Search..."
                            value={values.userId}
                            onFocus={() => setIsFocus(true)}
                            onBlur={() => setIsFocus(false)}
                            onChange={item => {
                                setFieldValue('userId', item.value);
                                setIsFocus(false);
                            }}
                        />
                    )}
                    {touched.userId && errors.userId && <Text style={styles.errorText}>{errors.userId}</Text>}
                 </View>
              )}

              {/* --- 2. Department Selection --- */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Department</Text>
                <View style={styles.pickerContainer}>
                    <Picker selectedValue={values.departmentId} onValueChange={(val) => setFieldValue("departmentId", val)}>
                        <Picker.Item label="Select Department..." value={null} />
                        {departments.map((d: any) => (<Picker.Item key={d.id} label={d.name} value={d.id} />))}
                    </Picker>
                </View>
                {touched.departmentId && errors.departmentId && <Text style={styles.errorText}>{errors.departmentId}</Text>}
              </View>

              {/* --- 3. Position --- */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Position</Text>
                <TextInput 
                    style={styles.input} 
                    value={values.position} 
                    onChangeText={handleChange("position")} 
                    placeholder="e.g. Senior Technician" 
                />
                {touched.position && errors.position && <Text style={styles.errorText}>{errors.position}</Text>}
              </View>

              {/* --- 4. Expertise --- */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Expertise</Text>
                <TextInput 
                    style={styles.input} 
                    value={values.expertise} 
                    onChangeText={handleChange("expertise")} 
                    placeholder="e.g. Electric, AC Repair" 
                />
                {touched.expertise && errors.expertise && <Text style={styles.errorText}>{errors.expertise}</Text>}
              </View>

               {/* --- 5. Shift --- */}
               <View style={styles.inputGroup}>
                <Text style={styles.label}>Shift</Text>
                <TextInput 
                    style={styles.input} 
                    value={values.shift} 
                    onChangeText={handleChange("shift")} 
                    placeholder="e.g. 08:00 - 17:00" 
                />
                {touched.shift && errors.shift && <Text style={styles.errorText}>{errors.shift}</Text>}
              </View>

              {/* --- 6. Hire Date --- */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Hire Date</Text>
                <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.input}>
                    <Text>{hireDate.toLocaleDateString()}</Text>
                </TouchableOpacity>
                {showDatePicker && (
                    <DateTimePicker
                        value={hireDate}
                        mode="date"
                        display="default"
                        onChange={(event, selectedDate) => {
                            setShowDatePicker(false);
                            if (selectedDate) setHireDate(selectedDate);
                        }}
                    />
                )}
              </View>

              {/* --- 7. Status (Only Edit Mode) --- */}
              {userIdParam && (
                 <View style={styles.inputGroup}>
                    <Text style={styles.label}>Status</Text>
                    <View style={styles.pickerContainer}>
                        <Picker selectedValue={values.currentStatus} onValueChange={(val) => setFieldValue("currentStatus", val)}>
                            <Picker.Item label="Off Duty" value="OffDuty" />
                            <Picker.Item label="Available" value="Available" />
                            <Picker.Item label="Busy" value="Busy" />
                            <Picker.Item label="On Leave" value="OnLeave" />
                        </Picker>
                    </View>
                 </View>
              )}

              {/* --- Submit Button --- */}
              <TouchableOpacity style={styles.btnSubmit} onPress={() => handleSubmit()} disabled={isCreating || isUpdating}>
                 {isCreating || isUpdating ? <ActivityIndicator color="#fff"/> : <Text style={styles.btnText}>Save Profile</Text>}
              </TouchableOpacity>

            </View>
          )}
        </Formik>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
    title: { fontSize: 24, fontWeight: "bold", color: COLORS.primary, marginBottom: 20, textAlign: "center" },
    inputGroup: { marginBottom: 15 },
    label: { fontSize: 14, marginBottom: 5, fontWeight: "500", color: "#555" },
    input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 12, backgroundColor: "#fff", fontSize: 16 },
    pickerContainer: { borderWidth: 1, borderColor: "#ddd", borderRadius: 8, backgroundColor: "#fff" },
    errorText: { color: COLORS.red, fontSize: 12, marginTop: 4 },
    btnSubmit: { backgroundColor: COLORS.primary, padding: 15, borderRadius: 8, alignItems: "center", marginTop: 20, marginBottom: 50 },
    btnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
    imagePreview: { width: 100, height: 100, borderRadius: 50 },
    imagePlaceholder: { width: 100, height: 100, borderRadius: 50, backgroundColor: "#f0f0f0", justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: "#ddd", borderStyle: 'dashed' },
    
    // Dropdown Styles
    dropdown: {
      height: 50,
      borderColor: '#ddd',
      borderWidth: 1,
      borderRadius: 8,
      paddingHorizontal: 8,
      backgroundColor: 'white',
    },
    placeholderStyle: {
      fontSize: 16,
      color: COLORS.gray,
    },
    selectedTextStyle: {
      fontSize: 16,
    },
    iconStyle: {
      width: 20,
      height: 20,
    },
    inputSearchStyle: {
      height: 40,
      fontSize: 16,
    },
});