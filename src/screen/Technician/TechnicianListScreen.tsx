import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, Alert } from "react-native";
import React from "react";
import { COLORS } from "../../common";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { BackBtn } from "../../ui";
import { useNavigation } from "@react-navigation/native";
import { showMessage } from "react-native-flash-message";

import styles from "../Location/LocationListScreen.style"; // ใช้ Style เดิมไปก่อนได้ หรือสร้างใหม่
import TechnicianCard from "../../components/technician/TechnicianCard";
import { useGetTechniciansQuery, useDeleteTechnicianMutation } from "../../redux/apis/technicianApi";

export default function TechnicianListScreen() {
  const navigation = useNavigation<any>();
  const { data, isLoading, refetch, isFetching } = useGetTechniciansQuery(undefined, { refetchOnMountOrArgChange: true });
  const [deleteTechnician] = useDeleteTechnicianMutation();

  const technicians = data?.result || [];

  const handleEdit = (item: any) => {
    navigation.navigate("TechnicianUpsertScreen", { id: item.userId }); // ส่ง userId (String)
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
        <TouchableOpacity onPress={() => navigation.navigate("TechnicianUpsertScreen")}>
          <Ionicons name="add-circle-sharp" size={35} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={technicians}
          keyExtractor={(item) => item.userId} // ใช้ userId เป็น key
          contentContainerStyle={{ padding: 20 }}
          refreshing={isFetching}
          onRefresh={refetch}
          ListEmptyComponent={<Text style={{textAlign:'center', marginTop: 20}}>No technicians found.</Text>}
          renderItem={({ item }) => (
            <TechnicianCard item={item} onEdit={handleEdit} onDelete={handleDelete} />
          )}
        />
      )}
    </SafeAreaView>
  );
}