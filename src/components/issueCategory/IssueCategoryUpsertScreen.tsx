import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { Formik } from "formik";
import * as Yup from "yup";
import { Picker } from "@react-native-picker/picker";
import { showMessage } from "react-native-flash-message";
import { SafeAreaView } from "react-native-safe-area-context";

import styles from "./IssueCategoryUpsertScreen.style";
import { COLORS } from "../../common";
import { BackBtn } from "../../ui"; // หรือ BackBtn1 ตามที่คุณใช้

// APIs
import {
  useCreateIssueCategoryMutation,
  useUpdateIssueCategoryMutation,
  useGetIssueCategoryByIdQuery,
} from "../../redux/apis/issueCategoryApi";
import { useGetActiveDepartmentsQuery } from "../../redux/apis/departmentApi";

// Navigation Types (ปรับให้ตรงกับไฟล์ Type ของคุณ)
import { RootStackParamList } from "../../navigates/typeRootStack";

// Validation Schema
const validationSchema = Yup.object().shape({
  categoryName: Yup.string().required("Category Name is required"),
  departmentId: Yup.number().required("Please select a department").nullable(),
});

export default function IssueCategoryUpsertScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<RootStackParamList, "IssueCategoryUpsertScreen">>(); // ต้องเพิ่มใน Stack Type
  
  // รับ ID มา (ถ้ามี = Edit, ถ้าไม่มี = Create)
  const id = route.params?.id; 

  const [initialValues, setInitialValues] = useState({
    categoryName: "",
    departmentId: null as number | null,
  });

  // API Hooks
  const [createCategory, { isLoading: isCreating }] = useCreateIssueCategoryMutation();
  const [updateCategory, { isLoading: isUpdating }] = useUpdateIssueCategoryMutation();
  
  // Fetch Data (กรณี Edit)
  const { data: itemData, isLoading: isLoadingItem } = useGetIssueCategoryByIdQuery(id!, {
    skip: !id, // ถ้าไม่มี ID ไม่ต้องดึง
  });

  // Fetch Departments (สำหรับ Dropdown)
  const { data: deptData, isLoading: isLoadingDept } = useGetActiveDepartmentsQuery(undefined);
  const departments = deptData?.result || [];

  // เมื่อข้อมูล Item มา (กรณี Edit) ให้เอาใส่ Form
  useEffect(() => {
    if (itemData?.result) {
      setInitialValues({
        categoryName: itemData.result.categoryName,
        departmentId: itemData.result.departmentId,
      });
    }
  }, [itemData]);

  // Handle Submit
  const handleOnSubmit = async (values: any) => {
    try {
      let res: any;
      const payload = {
        categoryName: values.categoryName,
        departmentId: Number(values.departmentId),
      };

      if (id) {
        // UPDATE
        res = await updateCategory({ id: id, ...payload });
      } else {
        // CREATE
        res = await createCategory(payload);
      }

      if (res.data?.isSuccess) {
        showMessage({
          message: id ? "Updated Successfully" : "Created Successfully",
          type: "success",
        });
        navigation.goBack(); // กลับหน้า List
      } else {
        const errorMsg = res.data?.errorMessages?.[0] || "Operation Failed";
        showMessage({ message: errorMsg, type: "danger" });
      }
    } catch (error) {
      showMessage({ message: "Something went wrong", type: "danger" });
    }
  };

  if (isLoadingItem) {
    return <ActivityIndicator size="large" color={COLORS.primary} style={{ flex: 1 }} />;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>
      <View style={{ paddingHorizontal: 20, marginTop: 10 }}>
        <BackBtn onPress={() => navigation.goBack()} />
      </View>

      <View style={styles.container}>
        <Text style={styles.title}>{id ? "Edit Category" : "Create Category"}</Text>

        <Formik
          enableReinitialize={true} // สำคัญ! เพื่อให้ Form อัปเดตเมื่อค่า initialValues เปลี่ยน (ตอนดึงข้อมูลเสร็จ)
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleOnSubmit}
        >
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            values,
            errors,
            touched,
            setFieldValue,
          }) => (
            <View>
              {/* --- Input Name --- */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Category Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter category name"
                  value={values.categoryName}
                  onChangeText={handleChange("categoryName")}
                  onBlur={handleBlur("categoryName")}
                />
                {touched.categoryName && errors.categoryName && (
                  <Text style={styles.errorText}>{errors.categoryName}</Text>
                )}
              </View>

              {/* --- Dropdown Department --- */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Department</Text>
                <View style={styles.pickerContainer}>
                  {isLoadingDept ? (
                    <ActivityIndicator size="small" color={COLORS.primary} />
                  ) : (
                    <Picker
                      selectedValue={values.departmentId}
                      onValueChange={(itemValue) =>
                        setFieldValue("departmentId", itemValue)
                      }
                    >
                      <Picker.Item label="Select Department..." value={null} color={COLORS.gray} />
                      {departments.map((dept: any) => (
                        <Picker.Item
                          key={dept.id}
                          label={dept.name}
                          value={dept.id}
                        />
                      ))}
                    </Picker>
                  )}
                </View>
                {touched.departmentId && errors.departmentId && (
                  <Text style={styles.errorText}>{errors.departmentId}</Text>
                )}
              </View>

              {/* --- Buttons --- */}
              <View style={styles.btnContainer}>
                <TouchableOpacity
                  style={styles.btnCancel}
                  onPress={() => navigation.goBack()}
                >
                  <Text style={styles.btnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.btnSubmit}
                  onPress={() => handleSubmit()}
                  disabled={isCreating || isUpdating}
                >
                  {isCreating || isUpdating ? (
                    <ActivityIndicator color={COLORS.white} />
                  ) : (
                    <Text style={styles.btnText}>{id ? "Update" : "Create"}</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}
        </Formik>
      </View>
    </SafeAreaView>
  );
}