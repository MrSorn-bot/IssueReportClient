import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  Alert,
  StatusBar,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import React, { useState } from "react";
import { Formik } from "formik";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { RootStackParamList } from "../../navigates/typeRootStack";
import { LoginSchema } from "../../common";
import { FormButton, FormInput } from "../../ui"; 
import { loginDto } from "../../interfaces/dto";
import { useLoginUserMutation } from "../../redux/apis/authApi";
import { useDispatch } from "react-redux";
import { showMessage } from "react-native-flash-message";
import userModel from "../../interfaces/userModel"; 
import AsyncStorage from "@react-native-async-storage/async-storage";
import { jwtDecode } from "jwt-decode";
import { setLoggedInUser } from "../../redux/userAuthSlice";
import { SafeAreaView } from "react-native-safe-area-context";

// ✅ กำหนด Palette สีม่วงอ่อน (Theme)
const THEME = {
  primary: "#7E57C2",    // ม่วงเข้ม (ปุ่ม/ไอคอน)
  secondary: "#9575CD",  // ม่วงกลาง
  background: "#F3E5F5", // ม่วงอ่อนมาก (พื้นหลังแอป)
  surface: "#FFFFFF",    // สีขาว (พื้นหลัง input)
  text: "#4A148C",       // ม่วงเข้มเกือบดำ (ตัวหนังสือ)
  gray: "#B0BEC5",       // เทา
  error: "#EF5350",      // แดง
};

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [obsecureText, setObsecureText] = useState(true);
  
  const { navigate } = useNavigation<NavigationProp<RootStackParamList>>();
  const dispatch = useDispatch();
  const [loginUser] = useLoginUserMutation();

  const inValidForm = () => {
    Alert.alert("แจ้งเตือน", "กรุณากรอกข้อมูลให้ครบถ้วน", [{ text: "ตกลง" }]);
  };

  const login = async (userInput: loginDto) => {
    setLoading(true); // เริ่มหมุน
    try {
      const response: any = await loginUser({
        email: userInput.email, 
        password: userInput.password,
      });

      // --- 1. กรณี Login สำเร็จ ---
      if (response.data && response.data.isSuccess) {
        const apiResult = response.data.result; 
        const { token } = apiResult;
        
        await AsyncStorage.setItem("token", token);
        const decoded: any = jwtDecode(token);
        
        // ✅ Map ข้อมูลให้ตรงกับ Interface userModel (ที่มี nameid)
        const userDetails: userModel = {
          nameid: decoded.nameid || decoded.sub || "", 
          id: decoded.nameid || decoded.sub || "",     
          email: decoded.email || "",
          role: decoded.role || "",
          firstName: decoded.firstName || decoded.given_name || "", 
          lastName: decoded.lastName || decoded.family_name || "",
          token: token
        };
        
        dispatch(setLoggedInUser(userDetails));
        setLoading(false); // ✅ หยุดหมุน
        navigate("MainTabs", { screen: "PROFILE" } as any);

      } 
      // --- 2. กรณีไม่สำเร็จ (รหัสผิด / อีเมลไม่มีในระบบ) ---
      else {
        setLoading(false); // ✅ หยุดหมุนทันที
        
        let errorMsg = "อีเมลหรือรหัสผ่านไม่ถูกต้อง"; 
        if (response.error?.data?.errorMessages?.[0]) {
            errorMsg = response.error.data.errorMessages[0];
        } else if (response.data?.message) {
            errorMsg = response.data.message;
        }

        showMessage({
          message: "เข้าสู่ระบบไม่สำเร็จ",
          description: errorMsg,
          type: "danger",
          backgroundColor: THEME.error,
          color: "#fff",
          icon: "danger",
        });
      }

    } catch (error) {
      setLoading(false); // ✅ หยุดหมุนหากเกิด Error รุนแรง
      Alert.alert("Error", "เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
    }
  };

  const initialData: loginDto = {
    email: "", 
    password: "",
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={THEME.background} />
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"} 
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 25 }}>
          
          {/* ปุ่ม Back */}
          <View style={styles.backBtnContainer}>
            <TouchableOpacity onPress={() => navigate({ name: "MainTabs" } as never)}>
               <Ionicons name="arrow-back" size={28} color={THEME.primary} />
            </TouchableOpacity>
          </View>

          {/* Header (ใช้ไอคอนแทนรูปภาพ) */}
          <View style={styles.headerContainer}>
            <View style={styles.iconCircle}>
                <MaterialCommunityIcons name="account-circle-outline" size={70} color={THEME.primary} />
            </View>
            <Text style={styles.title}>ยินดีต้อนรับ</Text>
            <Text style={styles.subTitle}>เข้าสู่ระบบจัดการงานซ่อมของคุณ</Text>
          </View>

          <Formik
            initialValues={initialData}
            validationSchema={LoginSchema}
            onSubmit={(values) => login(values)}
          >
            {({ handleChange, touched, handleSubmit, values, errors, isValid, handleBlur }) => (
              <View style={styles.formContainer}>
                
                {/* Email */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>อีเมล</Text>
                  <View style={[styles.inputWrapper, touched.email && errors.email ? styles.inputError : null]}>
                    <MaterialCommunityIcons name="email-outline" size={20} color={THEME.primary} style={styles.iconStyle} />
                    <FormInput
                      placeholder="name@example.com"
                      placeholderTextColor={THEME.gray}
                      value={values.email}
                      onChangeText={handleChange("email")}
                      onBlur={handleBlur("email")}
                      style={styles.textInput}
                      autoCapitalize="none"
                      keyboardType="email-address"
                    />
                  </View>
                  {touched.email && errors.email && <Text style={styles.errorMessage}>{errors.email}</Text>}
                </View>

                {/* Password */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>รหัสผ่าน</Text>
                  <View style={[styles.inputWrapper, touched.password && errors.password ? styles.inputError : null]}>
                    <MaterialCommunityIcons name="lock-outline" size={20} color={THEME.primary} style={styles.iconStyle} />
                    <FormInput
                      secureTextEntry={obsecureText}
                      placeholder="••••••••"
                      placeholderTextColor={THEME.gray}
                      value={values.password}
                      onChangeText={handleChange("password")}
                      onBlur={handleBlur("password")}
                      style={styles.textInput}
                    />
                    <TouchableOpacity onPress={() => setObsecureText(!obsecureText)}>
                      <MaterialCommunityIcons name={obsecureText ? "eye-outline" : "eye-off-outline"} size={20} color={THEME.gray} />
                    </TouchableOpacity>
                  </View>
                  {touched.password && errors.password && <Text style={styles.errorMessage}>{errors.password}</Text>}
                </View>

                {/* Submit Button */}
                <View style={{ marginTop: 25 }}>
                    <FormButton
                        loading={loading}
                        title={"เข้าสู่ระบบ"}
                        onPress={isValid ? handleSubmit : inValidForm}
                        isValid={isValid}
                        style={styles.loginBtn} 
                    />
                </View>

                <View style={styles.footer}>
                    <Text style={{ color: THEME.gray }}>ยังไม่มีบัญชี? </Text>
                    <TouchableOpacity onPress={() => navigate("Register")}>
                        <Text style={styles.registerLink}>สมัครสมาชิกที่นี่</Text>
                    </TouchableOpacity>
                </View>
              </View>
            )}
          </Formik>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background },
  backBtnContainer: { marginTop: 10, alignSelf: 'flex-start' },
  headerContainer: { alignItems: "center", marginTop: 10, marginBottom: 35 },
  iconCircle: { width: 110, height: 110, borderRadius: 55, backgroundColor: "#FFFFFF", justifyContent: "center", alignItems: "center", marginBottom: 15, shadowColor: THEME.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 10, elevation: 6 },
  title: { fontSize: 26, fontWeight: "bold", color: THEME.text, marginBottom: 5 },
  subTitle: { fontSize: 14, color: THEME.secondary, fontWeight: "500" },
  formContainer: { width: '100%' },
  inputGroup: { marginBottom: 18 },
  label: { fontSize: 14, fontWeight: "600", color: THEME.text, marginBottom: 8, marginLeft: 4 },
  inputWrapper: { flexDirection: "row", alignItems: "center", backgroundColor: THEME.surface, borderRadius: 15, paddingHorizontal: 15, height: 55, borderWidth: 1, borderColor: "transparent", shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  inputError: { borderColor: THEME.error },
  iconStyle: { marginRight: 12 },
  textInput: { flex: 1, color: "#333", fontSize: 16 },
  errorMessage: { color: THEME.error, fontSize: 12, marginTop: 5, marginLeft: 5 },
  loginBtn: { backgroundColor: THEME.primary, borderRadius: 15, height: 55, justifyContent: 'center' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 25, marginBottom: 40 },
  registerLink: { color: THEME.primary, fontWeight: 'bold', fontSize: 15 }
});