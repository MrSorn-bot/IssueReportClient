import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import React, { useState } from "react";
import { Formik } from "formik";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { RootStackParamList } from "../../navigates/typeRootStack";
import { COLORS, LoginSchema } from "../../common";
import styles from "./Login.style";
import { BackBtn, FormButton, FormInput } from "../../ui";
import { loginDto } from "../../interfaces/dto";
import { useLoginUserMutation } from "../../redux/apis/authApi";
import { useDispatch } from "react-redux";
import { showMessage } from "react-native-flash-message";
import { apiResponse, userModel } from "../../interfaces";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { jwtDecode } from "jwt-decode";
import { setLoggedInUser } from "../../redux/userAuthSlice";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [obsecureText, setObsecureText] = useState(true);
  
  const { navigate } = useNavigation<NavigationProp<RootStackParamList>>();
  const dispatch = useDispatch();
  const [loginUser] = useLoginUserMutation();

  const inValidForm = () => {
    Alert.alert("Invalid Form", "Please provide all required fields", [
      { text: "Cancel", onPress: () => {} },
      { text: "Continue", onPress: () => {} },
    ]);
  };

  const login = async (userInput: loginDto) => {
    setLoading(true);
    console.log("Attempting login with:", userInput.email);

    try {
      // ใช้ any เพื่อความยืดหยุ่นในการแกะข้อมูล response
      const response: any = await loginUser({
        email: userInput.email, 
        password: userInput.password,
      });

      console.log("Login Response Data:", response);

      // --- กรณี Login สำเร็จ ---
      // เช็คว่ามี data และ isSuccess เป็น true
      if (response.data && response.data.isSuccess) {
        
        // ✅ [จุดที่แก้ไข]: ต้องเจาะเข้าไปที่ .result ก่อนถึงจะเจอ token
        // โครงสร้าง: response.data (RTK) -> result (API Model) -> token
        const apiResult = response.data.result; 

        if (!apiResult || !apiResult.token) {
          throw new Error("Token not found inside response.data.result");
        }

        const { token } = apiResult;
        
        // บันทึก Token
        await AsyncStorage.setItem("token", token);
        console.log("Token Saved");

        // Decode Token
        const decoded: any = jwtDecode(token);
        console.log("Decoded Token:", decoded);

        const userDetails: userModel = {
          firstName: decoded.firstName || decoded.given_name || "", 
          lastName: decoded.lastName || decoded.family_name || "",
          id: decoded.nameid || decoded.sub || decoded.id || "", 
          email: decoded.email || "",
          role: decoded.role || "",
        };
        
        dispatch(setLoggedInUser(userDetails));

        console.log("Navigating to Profile...");
        navigate("MainTabs", { screen: "PROFILE" });

      } 
      // --- กรณี Login ไม่สำเร็จ (หรือ Backend ตอบกลับ Error) ---
      else {
        console.log("Login Error Object:", response.error || response.data);

        // พยายามดึง Error Message ออกมา
        let errorMsg = "Login Failed";
        
        // กรณี RTK Query Error (เช่น Network Error)
        if (response.error) {
           const errData = response.error.data;
           if (errData) {
               if (errData.errorMessages && errData.errorMessages.length > 0) {
                   errorMsg = errData.errorMessages[0];
               } else if (errData.message) {
                   errorMsg = errData.message;
               }
           }
        } 
        // กรณี Backend ตอบ 200 แต่ isSuccess = false
        else if (response.data && !response.data.isSuccess) {
            if (response.data.errorMessages && response.data.errorMessages.length > 0) {
                errorMsg = response.data.errorMessages[0];
            } else if (response.data.message) { // กรณีที่คุณใส่ message ใน ApiResponse (ตามที่แก้ล่าสุด)
                errorMsg = response.data.message; 
            }
        }

        showMessage({
          message: errorMsg,
          type: "warning",
          backgroundColor: COLORS.tertiary,
          color: COLORS.white,
          icon: { icon: "auto", position: "left" }, 
        });
      }

    } catch (error) {
      console.error("Critical Login Error:", error);
      Alert.alert("Error", "Something went wrong during login.");
    } finally {
      setLoading(false);
    }
  };

  const initialData: loginDto = {
    email: "s@a", 
    password: "123",
  };

  return (
    <ScrollView>
      <SafeAreaView>
      <View style={{ marginHorizontal: 20 }}>
        
        <BackBtn onPress={() => navigate({ name: "MainTabs" } as never)} />
        
        <Image source={require("../../Images/bk.png")} style={styles.cover} />

        <Text style={styles.title}>Unlimited Luxurious RedMango</Text>
        <Formik
          initialValues={initialData}
          validationSchema={LoginSchema}
          onSubmit={(values) => login(values)}
        >
          {({
            handleChange,
            touched,
            handleSubmit,
            values,
            errors,
            isValid,
          }) => (
            <View>
              {/* --- EMAIL Input --- */}
              <View style={styles.wrapper}>
                <Text style={styles.label}>Email</Text>
                <View
                  style={styles.inputWrapper(
                    touched.email ? COLORS.secondary : COLORS.offwhite
                  )}
                >
                  <MaterialCommunityIcons
                    name="email-outline"
                    size={20}
                    color={COLORS.gray}
                    style={styles.iconStyle}
                  />

                  <FormInput
                    placeholder="Email Address"
                    value={values.email}
                    onChangeText={handleChange("email")}
                    style={{ flex: 1 }}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                </View>
                {touched.email && errors.email && (
                  <Text style={styles.errorMessage}>{errors.email}</Text>
                )}
              </View>

              {/* --- Password Input --- */}
              <View style={styles.wrapper}>
                <Text style={styles.label}>Password</Text>
                <View
                  style={styles.inputWrapper(
                    touched.password ? COLORS.secondary : COLORS.offwhite
                  )}
                >
                  <MaterialCommunityIcons
                    name="lock-outline"
                    size={20}
                    color={COLORS.gray}
                    style={styles.iconStyle}
                  />

                  <FormInput
                    secureTextEntry={obsecureText}
                    placeholder="Password"
                    value={values.password}
                    onChangeText={handleChange("password")}
                    style={{ flex: 1 }}
                  />

                  <TouchableOpacity
                    onPress={() => {
                      setObsecureText(!obsecureText);
                    }}
                  >
                    <MaterialCommunityIcons
                      name={obsecureText ? "eye-outline" : "eye-off-outline"}
                      size={18}
                    />
                  </TouchableOpacity>
                </View>
                {touched.password && errors.password && (
                  <Text style={styles.errorMessage}>{errors.password}</Text>
                )}
              </View>

              <FormButton
                loading={loading}
                title={"L O G I N"}
                onPress={isValid ? handleSubmit : inValidForm}
                isValid={isValid}
              />

              <Text
                style={styles.registration}
                onPress={() => {
                  navigate("Register");
                }}
              >
                Register
              </Text>
            </View>
          )}
        </Formik>
      </View>
</SafeAreaView>
    </ScrollView>
  );
}