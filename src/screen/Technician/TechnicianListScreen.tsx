import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, Alert } from "react-native";
import React from "react";
import { COLORS } from "../../common";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { BackBtn } from "../../ui";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack"; // ✅ Import เพิ่ม
import { showMessage } from "react-native-flash-message";

import styles from "../Location/LocationListScreen.style";
import TechnicianCard from "../../components/technician/TechnicianCard";
import { useGetTechniciansQuery, useDeleteTechnicianMutation } from "../../redux/apis/technicianApi";
import { RootStackParamList } from "../../navigates/typeRootStack"; // ✅ Import RootStackParamList

export default function TechnicianListScreen() {
  // ✅ ระบุ Type ให้ navigation เพื่อให้ Auto-complete ชื่อหน้าจอขึ้นมา
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  
  const { data, isLoading, refetch, isFetching } = useGetTechniciansQuery(undefined, { refetchOnMountOrArgChange: true });
  const [deleteTechnician] = useDeleteTechnicianMutation();

  const technicians = data?.result || [];

  // ✅✅ 1. ฟังก์ชันสำหรับลิงก์ไปหน้า Detail
  const handleDetail = (item: any) => {
    // ส่ง id ไปด้วย เพื่อให้หน้า Detail ไปดึงข้อมูลต่อ
    navigation.navigate("TechnicianDetailScreen", { id: item.userId });
  };

  const handleEdit = (item: any) => {
    navigation.navigate("TechnicianUpsertScreen", { id: item.userId });
  };

  const handleDelete = (id: string) => {
    Alert.alert("Confirm Delete", "This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const res: any = await deleteTechnician(id);
            if (res.data?.isSuccess) showMessage({ message: "Deleted", type: "success" });
            else showMessage({ message: "Failed", type: "danger" });
          } catch (e) { showMessage({ message: "Error", type: "danger" }); }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.header, { justifyContent: "space-between" }]}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <BackBtn onPress={() => navigation.goBack()} />
          <Text style={styles.title}>Technicians</Text>
        </View>
        {/* แก้ไขตรงนี้ให้ส่ง Object ว่าง {} หรือ undefined ตามที่ Type กำหนด */}
        <TouchableOpacity onPress={() => navigation.navigate("TechnicianUpsertScreen", { id: undefined })}>
          <Ionicons name="add-circle-sharp" size={35} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={technicians}
          keyExtractor={(item) => item.userId}
          contentContainerStyle={{ padding: 20 }}
          refreshing={isFetching}
          onRefresh={refetch}
          ListEmptyComponent={<Text style={{textAlign:'center', marginTop: 20}}>No technicians found.</Text>}
          renderItem={({ item }) => (
            <TechnicianCard 
                item={item} 
                // ✅✅ 2. ส่ง handleDetail เข้าไปใน onPress
                onPress={handleDetail}
                onEdit={handleEdit} 
                onDelete={handleDelete} 
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}