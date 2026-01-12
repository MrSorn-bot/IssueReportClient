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
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons"; // เพิ่ม Ionicons
import { showMessage } from "react-native-flash-message";
import { SafeAreaView } from "react-native-safe-area-context";
import { BackBtn } from "../../ui";
import { useNavigation, useIsFocused } from "@react-navigation/native"; // เพิ่ม useIsFocused
import styles from "./IssueCategoryListScreen.style";
import IssueCategoryCard from "../../components/issueCategory/IssueCategoryCard";

// APIs
import {
  useGetIssueCategoriesQuery,
  useDeleteIssueCategoryMutation,
} from "../../redux/apis/issueCategoryApi";
import { useGetActiveDepartmentsQuery } from "../../redux/apis/departmentApi";

// Interfaces
interface issueCategoryModel {
  id: number;
  categoryName: string;
  departmentId: number;
}

interface departmentModel {
  id: number;
  name: string;
}

export default function IssueCategoryListScreen() {
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused(); // เช็คว่าหน้าจอนี้ active อยู่ไหม (เพื่อให้ refetch ข้อมูล)

  // 1. Queries
  // refetchOnMountOrArgChange: true ช่วยให้โหลดข้อมูลใหม่ทุกครั้งที่กลับมาหน้านี้
  const { 
    data: catData, 
    isLoading: catLoading, 
    isFetching, 
    refetch 
  } = useGetIssueCategoriesQuery(undefined, { refetchOnMountOrArgChange: true });

  const { data: deptData } = useGetActiveDepartmentsQuery(undefined);

  // 2. Mutations (เหลือแค่ Delete เพราะ Create/Update ไปทำหน้าอื่นแล้ว)
  const [deleteCategory] = useDeleteIssueCategoryMutation();

  const categories: issueCategoryModel[] = catData?.result || [];
  const departments: departmentModel[] = deptData?.result || [];

  // --- Handlers ---

  // ไปหน้า Create
  const handleAdd = () => {
    navigation.navigate("IssueCategoryUpsertScreen"); 
  };

  // ไปหน้า Edit (ส่ง ID ไปด้วย)
  const handleEdit = (item: issueCategoryModel) => {
    navigation.navigate("IssueCategoryUpsertScreen", { id: item.id });
  };

  // ลบข้อมูล (เหมือนเดิม)
  const handleDelete = (id: number) => {
    Alert.alert("Confirm Delete", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const res: any = await deleteCategory(id);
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

  // Helper หาชื่อแผนก
  const getDeptName = (id: number) => {
    const dept = departments.find((d) => d.id === id);
    return dept ? dept.name : `Dept ID: ${id}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* --- Header Section (ปรับใหม่) --- */}
      <View style={[styles.header, { justifyContent: "space-between" }]}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <BackBtn onPress={() => navigation.goBack()} />
          <Text style={styles.title}>Issue Categories</Text>
        </View>

        {/* ปุ่ม Add (+) มุมขวาบน */}
        <TouchableOpacity onPress={handleAdd}>
          <Ionicons name="add-circle-sharp" size={35} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* --- List Section --- */}
      {catLoading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={categories}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          refreshing={isFetching}
          onRefresh={refetch} // Pull to Refresh
          ListEmptyComponent={
            <Text style={styles.emptyText}>No categories found.</Text>
          }
          renderItem={({ item }) => (
            <IssueCategoryCard
              item={item}
              deptName={getDeptName(item.departmentId)}
              onEdit={handleEdit}   // ✅ ส่งฟังก์ชันที่ navigate ไปหน้า Edit
              onDelete={handleDelete}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}