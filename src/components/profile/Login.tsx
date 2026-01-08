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
      const response: apiResponse = await loginUser({
        email: userInput.email, 
        password: userInput.password,
      });

      console.log("Login Response:", response);

      // --- กรณี Login สำเร็จ ---
      if (response.data) {
        
        // ใช้ any เพื่อข้าม Type check ชั่วคราว
        const result: any = response.data; 

        if (!result || !result.token) {
          throw new Error("Token not found in response");
        }

        const { token } = result;
        await AsyncStorage.setItem("token", token);

// ... (ส่วน Decode Token)
        const decoded: any = jwtDecode(token);
        console.log("Decoded Token:", decoded);

        // ✅ แก้ไขการ Map ID: เพิ่ม decoded.nameid เข้าไป
        const userDetails: userModel = {
          firstName: decoded.firstName || decoded.given_name || "", 
          lastName: decoded.lastName || decoded.family_name || "",
          
          // 👇 จุดที่แก้: Token ของ .NET มักใช้ชื่อ 'nameid'
          id: decoded.nameid || decoded.sub || decoded.id || "", 
          
          email: decoded.email || "",
          role: decoded.role || "",
        };
        
        dispatch(setLoggedInUser(userDetails));
        // ...

        // ✅ บังคับไปหน้า Profile
        console.log("Navigating to Profile...");
        navigate("MainTabs", { screen: "PROFILE" });

      } 
      // --- กรณี Login ไม่สำเร็จ (รหัสผิด / หา User ไม่เจอ) ---
      else if (response.error) {
        console.log("Login Error Object:", response.error);

        const errorObj = response.error as any;
        let errorMsg = "Login Failed";

        // Logic การดึง Error Message
        if (errorObj.data?.errors) {
          const firstKey = Object.keys(errorObj.data.errors)[0];
          if (firstKey && errorObj.data.errors[firstKey]) {
            errorMsg = errorObj.data.errors[firstKey][0]; 
          }
        } 
        else if (errorObj.data?.errorMessages?.[0]) {
          errorMsg = errorObj.data.errorMessages[0];
        } 
        else if (errorObj.data?.message) {
          errorMsg = errorObj.data.message;
        }
        else if (errorObj.error) {
          errorMsg = errorObj.error;
        }

        // แจ้งเตือน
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
      // ✅ บรรทัดนี้สำคัญมาก จะทำให้หยุดหมุนไม่ว่าจะเกิดอะไรขึ้น
      setLoading(false);
    }
  };

  const initialData: loginDto = {
    email: "users10@user", 
    password: "123",
  };

  return (
    <ScrollView>
      <View style={{ marginHorizontal: 20 }}>
        {/* ปุ่ม Back */}
       // แบบส่ง Object ตามที่ Error แนะนำ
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
    </ScrollView>
  );
}