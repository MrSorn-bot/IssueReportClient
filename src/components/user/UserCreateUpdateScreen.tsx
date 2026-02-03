import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Picker } from '@react-native-picker/picker'; // ต้องลง: npm install @react-native-picker/picker
import { useNavigation, useRoute } from '@react-navigation/native';
import { AntDesign } from '@expo/vector-icons';
import { COLORS } from '../../common';
import { SD_Roles } from '../../common/SD';
import { useCreateUserMutation, useUpdateUserMutation, useGetUserByIdQuery } from '../../redux/apis/userApi';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function UserCreateUpdateScreen() {
    const navigation = useNavigation();
    const route = useRoute<any>();
    
    // รับ ID มา (ถ้ามี = Edit Mode)
    const userId = route.params?.userId;
    const isEditMode = !!userId;

    // API Hooks
    const [createUser, { isLoading: isCreating }] = useCreateUserMutation();
    const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation();
    
    // ดึงข้อมูลเก่า (เฉพาะตอน Edit)
    const { data: userData, isLoading: isLoadingData } = useGetUserByIdQuery(userId, {
        skip: !isEditMode // ถ้าไม่ใช่ Edit Mode ไม่ต้องดึง
    });

    // State ฟอร์ม
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [role, setRole] = useState(SD_Roles.ENGINEER); // Default เป็น Engineer

    // Effect: เมื่อข้อมูลเก่าโหลดเสร็จ ให้เอามาใส่ในฟอร์ม
    useEffect(() => {
        if (isEditMode && userData?.result) {
            const user = userData.result;
            setEmail(user.email);
            setFirstName(user.firstName);
            setLastName(user.lastName);
            setRole(user.role);
        }
    }, [userData, isEditMode]);

    const handleSubmit = async () => {
        if (!email || !firstName || !lastName) {
            Alert.alert("Error", "Please fill in all required fields");
            return;
        }

        // ถ้า Create Mode ต้องเช็ค Password ด้วย
        if (!isEditMode && !password) {
            Alert.alert("Error", "Password is required for new user");
            return;
        }

        try {
            if (isEditMode) {
                // --- UPDATE ---
                await updateUser({
                    id: userId,
                    firstName,
                    lastName,
                    role
                }).unwrap();
                Alert.alert("Success", "User updated successfully", [
                    { text: "OK", onPress: () => navigation.goBack() }
                ]);
            } else {
                // --- CREATE ---
                await createUser({
                    email,
                    password,
                    firstname: firstName,
                    lastname: lastName,
                    role
                }).unwrap();
                Alert.alert("Success", "User created successfully", [
                    { text: "OK", onPress: () => navigation.goBack() }
                ]);
            }
        } catch (error: any) {
            console.error(error);
            Alert.alert("Error", error?.data?.errorMessages?.[0] || "Something went wrong");
        }
    };

    const isWorking = isCreating || isUpdating;

    if (isEditMode && isLoadingData) {
        return <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />;
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
        <ScrollView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <AntDesign name="arrowleft" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>
                    {isEditMode ? "Edit User" : "Create New User"}
                </Text>
            </View>

            <View style={styles.form}>
                {/* Email (แก้ไม่ได้ตอน Edit) */}
                <Text style={styles.label}>Email</Text>
                <TextInput 
                    style={[styles.input, isEditMode && styles.disabledInput]} 
                    value={email}
                    onChangeText={setEmail}
                    placeholder="example@email.com"
                    editable={!isEditMode} // ห้ามแก้ Email ตอน Edit
                    autoCapitalize="none"
                />

                {/* Password (โชว์เฉพาะตอน Create) */}
                {!isEditMode && (
                    <>
                        <Text style={styles.label}>Password</Text>
                        <TextInput 
                            style={styles.input} 
                            value={password}
                            onChangeText={setPassword}
                            placeholder="******"
                            secureTextEntry
                        />
                    </>
                )}

                <Text style={styles.label}>First Name</Text>
                <TextInput 
                    style={styles.input} 
                    value={firstName}
                    onChangeText={setFirstName}
                    placeholder="John"
                />

                <Text style={styles.label}>Last Name</Text>
                <TextInput 
                    style={styles.input} 
                    value={lastName}
                    onChangeText={setLastName}
                    placeholder="Doe"
                />

                {/* Role Picker */}
                <Text style={styles.label}>Role</Text>
                <View style={styles.pickerContainer}>
                    <Picker
                        selectedValue={role}
                        onValueChange={(itemValue) => setRole(itemValue)}
                    >
                        <Picker.Item label="Admin" value={SD_Roles.ADMIN} />
                        <Picker.Item label="Engineer" value={SD_Roles.ENGINEER} />
                        <Picker.Item label="Personnel/User" value={SD_Roles.PERSONNEL || "personnel"} />
                    </Picker>
                </View>

                {/* Submit Button */}
                <TouchableOpacity 
                    style={[styles.submitBtn, isWorking && { opacity: 0.7 }]} 
                    onPress={handleSubmit}
                    disabled={isWorking}
                >
                    {isWorking ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.submitText}>
                            {isEditMode ? "Save Changes" : "Create User"}
                        </Text>
                    )}
                </TouchableOpacity>
            </View>
        </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    header: { flexDirection: 'row', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#eee' },
    headerTitle: { fontSize: 20, fontWeight: 'bold', marginLeft: 15 },
    form: { padding: 20 },
    label: { fontSize: 16, marginBottom: 5, color: '#333', fontWeight: '500' },
    input: { 
        borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 15, fontSize: 16, backgroundColor: '#fafafa' 
    },
    disabledInput: { backgroundColor: '#e9ecef', color: '#888' },
    pickerContainer: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, marginBottom: 20, backgroundColor: '#fafafa' },
    submitBtn: { 
        backgroundColor: COLORS.primary || '#007AFF', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 
    },
    submitText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});