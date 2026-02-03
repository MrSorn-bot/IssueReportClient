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
import { Ionicons } from "@expo/vector-icons"; // ✅ เพิ่ม Icon

// APIs
import {
  useCreateLocationMutation,
  useUpdateLocationMutation,
  useGetLocationByIdQuery,
} from "../../redux/apis/locationApi";

// Navigation Types
import { RootStackParamList } from "../../navigates/typeRootStack";

const validationSchema = Yup.object().shape({
  name: Yup.string().required("Location Name is required"),
  // ✅ เพิ่ม Validation พิกัด (Optional)
  latitude: Yup.number().required("Latitude is required"),
  longitude: Yup.number().required("Longitude is required"),
});

export default function LocationUpsertScreen() {
  const navigation = useNavigation<any>();
  const route =
    useRoute<RouteProp<RootStackParamList, "LocationUpsertScreen">>();

  const id = route.params?.id;

  // ✅ เพิ่ม lat, lng ใน initialValues
  const [initialValues, setInitialValues] = useState({
    name: "",
    latitude: 0.0, // ค่า default
    longitude: 0.0,
  });

  const [createLocation, { isLoading: isCreating }] =
    useCreateLocationMutation();
  const [updateLocation, { isLoading: isUpdating }] =
    useUpdateLocationMutation();

  const { data: itemData, isLoading: isLoadingItem } = useGetLocationByIdQuery(
    id!,
    {
      skip: !id,
    }
  );

  useEffect(() => {
    if (itemData?.result) {
      setInitialValues({
        name: itemData.result.name,
        // ✅ ดึงพิกัดเดิมมาใส่ (ถ้ามี)
        latitude: itemData.result.latitude || 0.0,
        longitude: itemData.result.longitude || 0.0,
      });
    }
  }, [itemData]);

  const handleOnSubmit = async (values: any) => {
    try {
      let res: any;
      // ✅ ส่งพิกัดไปด้วย
      const payload = {
        name: values.name,
        latitude: Number(values.latitude),
        longitude: Number(values.longitude),
      };

      if (id) {
        res = await updateLocation({ id: id, ...payload });
      } else {
        res = await createLocation(payload);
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
    return (
      <ActivityIndicator
        size="large"
        color={COLORS.primary}
        style={{ flex: 1 }}
      />
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>
      <View style={{ paddingHorizontal: 20, marginTop: 10 }}>
        <BackBtn onPress={() => navigation.goBack()} />
      </View>

      <View style={styles.container}>
        <Text style={styles.title}>
          {id ? "Edit Location" : "Create Location"}
        </Text>

        <Formik
          enableReinitialize={true}
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleOnSubmit}
        >
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            setFieldValue,
            values,
            errors,
            touched,
          }) => (
            <View>
              {/* Name Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Location Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter location name"
                  value={values.name}
                  onChangeText={handleChange("name")}
                  onBlur={handleBlur("name")}
                />
                {touched.name && errors.name && (
                  <Text style={styles.errorText}>{errors.name}</Text>
                )}
              </View>

              {/* ✅ ส่วนเลือกแผนที่ */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Coordinates (Lat, Long)</Text>

                {/* แสดงค่าพิกัด */}
                <View
                  style={{ flexDirection: "row", gap: 10, marginBottom: 10 }}
                >
                  <TextInput
                    style={[
                      styles.input,
                      { flex: 1, backgroundColor: "#f0f0f0" },
                    ]}
                    value={values.latitude.toString()}
                    editable={false} // ห้ามแก้เอง ต้องกดแผนที่
                  />
                  <TextInput
                    style={[
                      styles.input,
                      { flex: 1, backgroundColor: "#f0f0f0" },
                    ]}
                    value={values.longitude.toString()}
                    editable={false}
                  />
                </View>

                {/* ปุ่มเปิดแผนที่ */}

                <TouchableOpacity
                  style={styles.mapBtn}
                  onPress={() => {
                    // ✅ เปลี่ยนเป็นพิกัด มรภ.กาญจนบุรี (KRU)
                    const KRU_LAT = 14.059;
                    const KRU_LNG = 99.4255;

                    navigation.navigate("MapPickerScreen", {
                      // ถ้าค่าเป็น 0 (เพิ่มใหม่) ให้ใช้พิกัด KRU
                      // ถ้ามีค่า (แก้ไข) ให้ใช้ค่าเดิม
                      initialLat:
                        values.latitude !== 0 ? values.latitude : KRU_LAT,
                      initialLng:
                        values.longitude !== 0 ? values.longitude : KRU_LNG,

                      onSelectLocation: (coords: any) => {
                        setFieldValue("latitude", coords.latitude);
                        setFieldValue("longitude", coords.longitude);
                      },
                    });
                  }}
                >
                  <Ionicons
                    name="map-outline"
                    size={20}
                    color={COLORS.white}
                    style={{ marginRight: 5 }}
                  />
                  <Text style={styles.btnText}>Select on Map</Text>
                </TouchableOpacity>

                {touched.latitude && errors.latitude && (
                  <Text style={styles.errorText}>
                    Please select location on map
                  </Text>
                )}
              </View>

              {/* Buttons */}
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
                    <Text style={styles.btnText}>
                      {id ? "Update" : "Create"}
                    </Text>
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
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLORS.primary,
    marginBottom: 20,
    textAlign: "center",
  },
  inputGroup: { marginBottom: 15 },
  label: { fontSize: 16, marginBottom: 5, fontWeight: "500" },
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: COLORS.white,
  },
  errorText: { color: COLORS.red, fontSize: 12, marginTop: 4 },
  btnContainer: {
    marginTop: 30,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  btnSubmit: {
    flex: 1,
    backgroundColor: COLORS.primary,
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginLeft: 10,
  },
  btnCancel: {
    flex: 1,
    backgroundColor: COLORS.gray,
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginRight: 10,
  },
  btnText: { color: COLORS.white, fontSize: 16, fontWeight: "bold" },

  // ✅ Style สำหรับปุ่ม Map
  mapBtn: {
    backgroundColor: "#28a745", // สีเขียว
    padding: 12,
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
});
