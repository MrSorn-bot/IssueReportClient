import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from "react-native";
import React, { useState } from "react";
import { Formik } from "formik";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { RootStackParamList } from "../../navigates/typeRootStack";
import { RegisterSchema } from "../../common";
import { FormButton, FormInput } from "../../ui";
import { SD_Roles } from "../../common/SD";
import RNPickerSelect from "react-native-picker-select";
import { apiResponse } from "../../interfaces";
import { registerDto } from "../../interfaces/dto";
import { useRegisterUserMutation } from "../../redux/apis/authApi";
import { showMessage } from "react-native-flash-message";
import { SafeAreaView } from "react-native-safe-area-context";

// Theme Colors
const THEME = {
  primary: "#7E57C2",    // ม่วงเข้ม
  secondary: "#9575CD",  // ม่วงกลาง
  background: "#F3E5F5", // ม่วงอ่อน (พื้นหลัง)
  surface: "#FFFFFF",    // ขาว (การ์ด/Input)
  text: "#4A148C",       // ม่วงเข้มเกือบดำ
  gray: "#B0BEC5",       // เทา
  error: "#EF5350",      // แดง
};

export default function Register() {
  const [registerUser] = useRegisterUserMutation();
  const [loading, setLoading] = useState(false);
  const [obsecureText, setObsecureText] = useState(true);

  const { navigate, canGoBack, goBack } = useNavigation<NavigationProp<RootStackParamList>>();

  const userTypeOptions = [
    { label: "Admin (ผู้ดูแลระบบ)", value: SD_Roles.ADMIN },
    { label: "Personnel (ผู้ใช้งานทั่วไป)", value: SD_Roles.PERSONNEL },
  ];

  const inValidForm = () => {
    Alert.alert("ข้อมูลไม่ครบถ้วน", "กรุณากรอกข้อมูลให้ครบทุกช่องที่มีเครื่องหมายดอกจัน", [
      { text: "ตกลง", onPress: () => {} },
    ]);
  };

  const register = async (userInput: registerDto) => {
    setLoading(true);
    try {
      const response: apiResponse = await registerUser({
        email: userInput.email,
        password: userInput.password,
        role: userInput.role,
        firstname: userInput.firstname,
        lastname: userInput.lastname,
      });

      if (response.data) {
        Alert.alert("สำเร็จ", "สร้างบัญชีเรียบร้อยแล้ว กรุณาเข้าสู่ระบบ", [
          { text: "ตกลง", onPress: () => navigate("Login") }
        ]);
      } else if (response.error) {
        const errorObj = response.error as any;
        let errorMsg = "ลงทะเบียนไม่สำเร็จ";
        if (errorObj.data?.errorMessages?.[0]) errorMsg = errorObj.data.errorMessages[0];
        
        showMessage({
          message: errorMsg,
          type: "warning",
          backgroundColor: THEME.error,
          color: "#fff",
          icon: "warning",
        });
      }
    } catch (error) {
      Alert.alert("ข้อผิดพลาด", "เกิดข้อผิดพลาดในการเชื่อมต่อ");
    } finally {
      setLoading(false);
    }
  };

  const initialData: registerDto = {
    email: "",
    password: "",
    firstname: "",
    lastname: "",
    role: SD_Roles.PERSONNEL,
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={THEME.background} />
      
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
          
          {/* Header Section */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => canGoBack() && goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color={THEME.primary} />
            </TouchableOpacity>
            
            <View style={styles.logoContainer}>
               <View style={styles.logoCircle}>
                   <MaterialCommunityIcons name="account-plus" size={50} color={THEME.primary} />
               </View>
            </View>
            
            <Text style={styles.title}>สร้างบัญชีใหม่</Text>
            <Text style={styles.subtitle}>กรอกข้อมูลเพื่อเริ่มต้นใช้งานระบบ</Text>
          </View>

          {/* Form Section */}
          <View style={styles.formContainer}>
            <Formik
              initialValues={initialData}
              validationSchema={RegisterSchema}
              onSubmit={(values) => register(values)}
            >
              {({ handleChange, touched, handleSubmit, values, errors, isValid, setFieldValue, handleBlur }) => (
                <View>
                  
                  {/* Name Row (Firstname & Lastname Side-by-Side) */}
                  <View style={styles.row}>
                      <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                        <Text style={styles.label}>ชื่อจริง</Text>
                        <View style={[styles.inputWrapper, touched.firstname && errors.firstname ? styles.inputError : null]}>
                            <FormInput
                                placeholder="สมชาย"
                                value={values.firstname}
                                onChangeText={handleChange("firstname")}
                                onBlur={handleBlur("firstname")}
                                style={styles.input}
                            />
                        </View>
                      </View>

                      <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>นามสกุล</Text>
                        <View style={[styles.inputWrapper, touched.lastname && errors.lastname ? styles.inputError : null]}>
                            <FormInput
                                placeholder="ใจดี"
                                value={values.lastname}
                                onChangeText={handleChange("lastname")}
                                onBlur={handleBlur("lastname")}
                                style={styles.input}
                            />
                        </View>
                      </View>
                  </View>
                  {/* Show Name Errors if any */}
                  {(touched.firstname && errors.firstname) || (touched.lastname && errors.lastname) ? (
                      <Text style={styles.errorMessage}>
                          {errors.firstname || errors.lastname}
                      </Text>
                  ) : null}


                  {/* Email */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>อีเมล</Text>
                    <View style={[styles.inputWrapper, touched.email && errors.email ? styles.inputError : null]}>
                      <MaterialCommunityIcons name="email-outline" size={20} color={THEME.primary} style={styles.icon} />
                      <FormInput
                        placeholder="example@mail.com"
                        value={values.email}
                        onChangeText={handleChange("email")}
                        onBlur={handleBlur("email")}
                        style={styles.input}
                        keyboardType="email-address"
                        autoCapitalize="none"
                      />
                    </View>
                    {touched.email && errors.email && <Text style={styles.errorMessage}>{errors.email}</Text>}
                  </View>

                  {/* Password */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>รหัสผ่าน</Text>
                    <View style={[styles.inputWrapper, touched.password && errors.password ? styles.inputError : null]}>
                      <MaterialCommunityIcons name="lock-outline" size={20} color={THEME.primary} style={styles.icon} />
                      <FormInput
                        secureTextEntry={obsecureText}
                        placeholder="••••••••"
                        value={values.password}
                        onChangeText={handleChange("password")}
                        onBlur={handleBlur("password")}
                        style={styles.input}
                      />
                      <TouchableOpacity onPress={() => setObsecureText(!obsecureText)}>
                        <Ionicons name={obsecureText ? "eye-off-outline" : "eye-outline"} size={20} color={THEME.gray} />
                      </TouchableOpacity>
                    </View>
                    {touched.password && errors.password && <Text style={styles.errorMessage}>{errors.password}</Text>}
                  </View>

                  {/* Role */}
                  {/* <View style={styles.inputGroup}>
                    <Text style={styles.label}>ตำแหน่งผู้ใช้งาน</Text>
                    <View style={styles.inputWrapper}>
                      <MaterialCommunityIcons name="shield-account-outline" size={20} color={THEME.primary} style={styles.icon} />
                      <View style={{ flex: 1 }}>
                        <RNPickerSelect
                          onValueChange={(value) => setFieldValue("role", value)}
                          items={userTypeOptions}
                          placeholder={{ label: "เลือกตำแหน่ง...", value: null }}
                          value={values.role}
                          style={{
                              inputIOS: styles.pickerText,
                              inputAndroid: styles.pickerText,
                              placeholder: { color: THEME.gray }
                          }}
                        />
                      </View>
                    </View>
                  </View> */}

                  {/* Submit Button */}
                  <View style={{ marginTop: 20 }}>
                      <FormButton
                        loading={loading}
                        title="ลงทะเบียน"
                        onPress={isValid ? handleSubmit : inValidForm}
                        isValid={isValid}
                        style={styles.submitBtn}
                      />
                  </View>
                  
                  {/* Login Link */}
                  <View style={styles.footer}>
                      <Text style={{ color: THEME.gray }}>มีบัญชีอยู่แล้ว? </Text>
                      <TouchableOpacity onPress={() => navigate("Login")}>
                          <Text style={styles.loginLink}>เข้าสู่ระบบ</Text>
                      </TouchableOpacity>
                  </View>

                </View>
              )}
            </Formik>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 20,
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    left: 20,
    top: 20,
    zIndex: 10,
    padding: 5,
  },
  logoContainer: {
    marginBottom: 15,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: THEME.surface,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: THEME.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: THEME.text,
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: THEME.secondary,
  },
  formContainer: {
    paddingHorizontal: 25,
    marginTop: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    color: THEME.text,
    fontWeight: '600',
    marginBottom: 8,
    marginLeft: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.surface,
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 50,
    borderWidth: 1,
    borderColor: 'transparent', // Default no border
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  inputError: {
    borderColor: THEME.error,
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#333',
    height: '100%',
  },
  pickerText: {
    fontSize: 16,
    color: '#333',
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  errorMessage: {
    color: THEME.error,
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  submitBtn: {
    backgroundColor: THEME.primary,
    borderRadius: 12,
    height: 50,
    shadowColor: THEME.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  loginLink: {
    color: THEME.primary,
    fontWeight: 'bold',
  }
});