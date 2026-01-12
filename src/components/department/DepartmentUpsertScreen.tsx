import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { Formik } from "formik";
import * as Yup from "yup";
import { showMessage } from "react-native-flash-message";
import { SafeAreaView } from "react-native-safe-area-context";
import { BackBtn } from "../../ui"; 
import { COLORS } from "../../common";

// APIs
import {
  useCreateDepartmentMutation,
  useUpdateDepartmentMutation,
  useGetDepartmentByIdQuery,
} from "../../redux/apis/departmentApi";

// Navigation Types
import { RootStackParamList } from "../../navigates/typeRootStack";

// Validation Schema
const validationSchema = Yup.object().shape({
  name: Yup.string().required("Department Name is required"),
  contactInfo: Yup.string().required("Contact Info is required"),
});

export default function DepartmentUpsertScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<RootStackParamList, "DepartmentUpsertScreen">>(); // อย่าลืมเพิ่ม Type นี้
  
  const id = route.params?.id;

  const [initialValues, setInitialValues] = useState({
    name: "",
    contactInfo: "",
  });

  // API Hooks
  const [createDepartment, { isLoading: isCreating }] = useCreateDepartmentMutation();
  const [updateDepartment, { isLoading: isUpdating }] = useUpdateDepartmentMutation();
  
  // Fetch Data for Edit
  const { data: itemData, isLoading: isLoadingItem } = useGetDepartmentByIdQuery(id!, {
    skip: !id,
  });

  useEffect(() => {
    if (itemData?.result) {
      setInitialValues({
        name: itemData.result.name,
        contactInfo: itemData.result.contactInfo || "",
      });
    }
  }, [itemData]);

  const handleOnSubmit = async (values: any) => {
    try {
      let res: any;
      const payload = {
        name: values.name,
        contactInfo: values.contactInfo,
      };

      if (id) {
        // UPDATE: ต้องส่ง isActive: true ด้วย
        res = await updateDepartment({ 
            id: id, 
            ...payload,
            isActive: true // ✅ สำคัญมาก ห้ามลืม!
        });
      } else {
        // CREATE
        res = await createDepartment(payload);
      }

      if (res.data?.isSuccess) {
        showMessage({
          message: id ? "Updated Successfully" : "Created Successfully",
          type: "success",
        });
        navigation.goBack();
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
        <Text style={styles.title}>{id ? "Edit Department" : "Create Department"}</Text>

        <Formik
          enableReinitialize={true}
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleOnSubmit}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
            <View>
              {/* Name Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Department Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter name"
                  value={values.name}
                  onChangeText={handleChange("name")}
                  onBlur={handleBlur("name")}
                />
                {touched.name && errors.name && (
                  <Text style={styles.errorText}>{errors.name}</Text>
                )}
              </View>

              {/* Contact Info Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Contact Info</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter contact info"
                  value={values.contactInfo}
                  onChangeText={handleChange("contactInfo")}
                  onBlur={handleBlur("contactInfo")}
                />
                {touched.contactInfo && errors.contactInfo && (
                  <Text style={styles.errorText}>{errors.contactInfo}</Text>
                )}
              </View>

              {/* Buttons */}
              <View style={styles.btnContainer}>
                <TouchableOpacity style={styles.btnCancel} onPress={() => navigation.goBack()}>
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

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", color: COLORS.primary, marginBottom: 20, textAlign: "center" },
  inputGroup: { marginBottom: 15 },
  label: { fontSize: 16, marginBottom: 5, fontWeight: "500" },
  input: { borderWidth: 1, borderColor: COLORS.gray, borderRadius: 8, padding: 12, fontSize: 16, backgroundColor: COLORS.white },
  errorText: { color: COLORS.red, fontSize: 12, marginTop: 4 },
  btnContainer: { marginTop: 30, flexDirection: "row", justifyContent: "space-between" },
  btnSubmit: { flex: 1, backgroundColor: COLORS.primary, padding: 15, borderRadius: 8, alignItems: "center", marginLeft: 10 },
  btnCancel: { flex: 1, backgroundColor: COLORS.gray, padding: 15, borderRadius: 8, alignItems: "center", marginRight: 10 },
  btnText: { color: COLORS.white, fontSize: 16, fontWeight: "bold" },
});