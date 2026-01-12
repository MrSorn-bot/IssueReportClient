import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from "react-native";
import React from "react";
import { COLORS } from "../../common";
import { Ionicons } from "@expo/vector-icons";
import { showMessage } from "react-native-flash-message";
import { SafeAreaView } from "react-native-safe-area-context";
import { BackBtn } from "../../ui";
import { useNavigation } from "@react-navigation/native";
import styles from "./DepartmentListScreen.style";
import DepartmentCard from "../../components/department/DepartmentCard"; // ✅ Import Card

// APIs
import {
  useGetActiveDepartmentsQuery,
  useDeleteDepartmentMutation,
} from "../../redux/apis/departmentApi";

// Interface
interface departmentModel {
  id: number;
  name: string;
  contactInfo: string;
}

export default function DepartmentListScreen() {
  const navigation = useNavigation<any>();

  // API Hooks
  // ใช้ refetchOnMountOrArgChange เพื่อให้โหลดใหม่ทุกครั้งที่กลับมาหน้านี้
  const { data, isLoading, isFetching, refetch } = useGetActiveDepartmentsQuery(undefined, {
    refetchOnMountOrArgChange: true 
  });
  
  const [deleteDepartment] = useDeleteDepartmentMutation();

  const departments: departmentModel[] = data?.result || [];

  // Handlers
  const handleAdd = () => {
    navigation.navigate("DepartmentUpsertScreen"); // ไปหน้า Create
  };

  const handleEdit = (item: departmentModel) => {
    navigation.navigate("DepartmentUpsertScreen", { id: item.id }); // ไปหน้า Edit พร้อม ID
  };

  const handleDelete = (id: number) => {
    Alert.alert("Confirm Delete", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const res: any = await deleteDepartment(id);
            if (res.data?.isSuccess) {
              showMessage({ message: "Deleted Successfully", type: "success" });
            } else {
              showMessage({ message: "Delete Failed", type: "danger" });
            }
          } catch (error) {
            showMessage({ message: "Something went wrong", type: "danger" });
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { justifyContent: "space-between" }]}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <BackBtn onPress={() => navigation.goBack()} />
          <Text style={styles.title}>Manage Departments</Text>
        </View>

        {/* ปุ่ม Add (+) */}
        <TouchableOpacity onPress={handleAdd}>
          <Ionicons name="add-circle-sharp" size={35} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* List */}
      {isLoading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={departments}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          refreshing={isFetching}
          onRefresh={refetch}
          ListEmptyComponent={<Text style={styles.emptyText}>No departments found.</Text>}
          renderItem={({ item }) => (
            <DepartmentCard 
                item={item} 
                onEdit={handleEdit} 
                onDelete={handleDelete} 
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}