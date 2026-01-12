import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  Image,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import React, { useState } from "react";
import { Formik } from "formik";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { RootStackParamList } from "../../navigates/typeRootStack";
import { COLORS, RegisterSchema } from "../../common"; 
import styles from "./Login.style";
import { BackBtn, FormButton, FormInput } from "../../ui";
import { SD_Roles } from "../../common/SD"; 
import RNPickerSelect from "react-native-picker-select";
import {  apiResponse } from "../../interfaces"; 
import { registerDto } from "../../interfaces/dto";
import { useRegisterUserMutation } from "../../redux/apis/authApi";
import { showMessage } from "react-native-flash-message";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Register() {
  const [registerUser] = useRegisterUserMutation();
  const [loading, setLoading] = useState(false);
  const [obsecureText, setObsecureText] = useState(true);
  
  const { navigate, canGoBack, goBack } =
    useNavigation<NavigationProp<RootStackParamList>>();

  // ✅ แก้ไข Options ให้ตรงกับ Backend (Admin, Personnel)
  const userTypeOptions = [
    { label: "Admin", value: SD_Roles.ADMIN },
    { label: "Personnel (General User)", value: SD_Roles.PERSONNEL }, 
  ];

  const inValidForm = () => {
    Alert.alert("Invalid Form", "Please provide all required fields", [
      { text: "Close", onPress: () => {} },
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

      // --- กรณีสมัครสำเร็จ ---
      if (response.data) {
        console.log("Register Success:", response.data);
        
        Alert.alert("Success", "Account created successfully! Please login.", [
          {
            text: "OK",
            onPress: () => {
                navigate("Login"); 
            }
          }
        ]);
        
      } 
      // --- กรณีเกิด Error ---
      else if (response.error) {
        console.log("Register Error:", response.error);

        const errorObj = response.error as any;
        let errorMsg = "Registration Failed";

        if (errorObj.data?.errors) {
          const firstKey = Object.keys(errorObj.data.errors)[0];
          if (firstKey && errorObj.data.errors[firstKey]) {
            errorMsg = errorObj.data.errors[firstKey][0]; 
          }
        } 
        else if (errorObj.data?.errorMessages?.[0]) {
          errorMsg = errorObj.data.errorMessages[0];
        } 
        else if (errorObj.error) {
          errorMsg = errorObj.error;
        }

        showMessage({
          message: errorMsg,
          type: "warning",
          backgroundColor: COLORS.red,
          color: COLORS.white,
          icon: "auto",
        });
      }
    } catch (error) {
      console.error("Critical Register Error:", error);
      Alert.alert("Error", "Something went wrong during registration.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Default Role เป็น PERSONNEL
  const initialData: registerDto = {
    email: "",
    password: "",
    firstname: "",
    lastname: "",
    role: SD_Roles.PERSONNEL,
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={{ marginHorizontal: 20, paddingBottom: 50 }}>
          <BackBtn
            onPress={() => {
              canGoBack() && goBack();
            }}
          />
          <Image source={require("../../Images/bk.png")} style={styles.cover} />

          <Text style={styles.title}>Register Account</Text>
          
          <Formik
            initialValues={initialData}
            validationSchema={RegisterSchema} 
            onSubmit={(values) => register(values)}
          >
            {({
              handleChange,
              touched,
              handleSubmit,
              values,
              errors,
              isValid,
              setFieldValue,
              handleBlur
            }) => (
              <View>
                {/* --- FIRST NAME --- */}
                <View style={styles.wrapper}>
                  <Text style={styles.label}>First Name</Text>
                  <View style={styles.inputWrapper(touched.firstname ? COLORS.secondary : COLORS.offwhite)}>
                    <MaterialCommunityIcons name="account-outline" size={20} color={COLORS.gray} style={styles.iconStyle} />
                    <FormInput
                      placeholder="First Name"
                      value={values.firstname}
                      onChangeText={handleChange("firstname")}
                      onBlur={handleBlur("firstname")}
                      style={{ flex: 1 }}
                    />
                  </View>
                  {touched.firstname && errors.firstname && <Text style={styles.errorMessage}>{errors.firstname}</Text>}
                </View>

                {/* --- LAST NAME --- */}
                <View style={styles.wrapper}>
                  <Text style={styles.label}>Last Name</Text>
                  <View style={styles.inputWrapper(touched.lastname ? COLORS.secondary : COLORS.offwhite)}>
                    <MaterialCommunityIcons name="account-outline" size={20} color={COLORS.gray} style={styles.iconStyle} />
                    <FormInput
                      placeholder="Last Name"
                      value={values.lastname}
                      onChangeText={handleChange("lastname")}
                      onBlur={handleBlur("lastname")}
                      style={{ flex: 1 }}
                    />
                  </View>
                  {touched.lastname && errors.lastname && <Text style={styles.errorMessage}>{errors.lastname}</Text>}
                </View>

                {/* --- EMAIL --- */}
                <View style={styles.wrapper}>
                  <Text style={styles.label}>Email</Text>
                  <View style={styles.inputWrapper(touched.email ? COLORS.secondary : COLORS.offwhite)}>
                    <MaterialCommunityIcons name="email-outline" size={20} color={COLORS.gray} style={styles.iconStyle} />
                    <FormInput
                      placeholder="Email Address"
                      value={values.email}
                      onChangeText={handleChange("email")}
                      onBlur={handleBlur("email")}
                      style={{ flex: 1 }}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>
                  {touched.email && errors.email && <Text style={styles.errorMessage}>{errors.email}</Text>}
                </View>

                {/* --- PASSWORD --- */}
                <View style={styles.wrapper}>
                  <Text style={styles.label}>Password</Text>
                  <View style={styles.inputWrapper(touched.password ? COLORS.secondary : COLORS.offwhite)}>
                    <MaterialCommunityIcons name="lock-outline" size={20} color={COLORS.gray} style={styles.iconStyle} />
                    <FormInput
                      secureTextEntry={obsecureText}
                      placeholder="Password"
                      value={values.password}
                      onChangeText={handleChange("password")}
                      onBlur={handleBlur("password")}
                      style={{ flex: 1 }}
                    />
                    <TouchableOpacity onPress={() => setObsecureText(!obsecureText)}>
                      <MaterialCommunityIcons name={obsecureText ? "eye-outline" : "eye-off-outline"} size={18} />
                    </TouchableOpacity>
                  </View>
                  {touched.password && errors.password && <Text style={styles.errorMessage}>{errors.password}</Text>}
                </View>

                {/* --- ROLE SELECTOR --- */}
                <View style={styles.wrapper}>
                  <Text style={styles.label}>Role</Text>
                  <View style={styles.inputWrapper(touched.role ? COLORS.secondary : COLORS.offwhite)}>
                    <MaterialCommunityIcons name="account-cog-outline" size={20} color={COLORS.gray} style={styles.iconStyle} />
                    <View style={pickerStyle.container}>
                      <RNPickerSelect
                        onValueChange={(value) => setFieldValue("role", value)}
                        items={userTypeOptions}
                        placeholder={{ label: "Select Role...", value: null }}
                        value={values.role}
                        style={{
                            inputIOS: { color: COLORS.primary, height: 40, paddingHorizontal: 10 },
                            inputAndroid: { color: COLORS.primary, height: 40, paddingHorizontal: 10 }
                        }}
                      />
                    </View>
                  </View>
                  {touched.role && errors.role && <Text style={styles.errorMessage}>{errors.role}</Text>}
                </View>

                <FormButton
                  loading={loading}
                  title={"R E G I S T E R"}
                  onPress={isValid ? handleSubmit : inValidForm}
                  isValid={isValid}
                />
              </View>
            )}
          </Formik>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const pickerStyle = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center', 
  },
});