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
import styles from "./LocationListScreen.style";
import LocationCard from "../../components/location/LocationCard"; // ✅ Import Card (ปรับ path ให้ตรงนะ)
import { locationModel } from "../../interfaces";

// APIs
import {
  useGetLocationsQuery,
  useDeleteLocationMutation,
} from "../../redux/apis/locationApi";

export default function LocationListScreen() {
  const navigation = useNavigation<any>();

  // API Hooks
  const { data, isLoading, isFetching, refetch } = useGetLocationsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  
  const [deleteLocation] = useDeleteLocationMutation();
  const locations: locationModel[] = data?.result || [];

  // Handlers
  const handleAdd = () => {
    navigation.navigate("LocationUpsertScreen"); // ไปหน้า Create
  };

  const handleEdit = (item: locationModel) => {
    navigation.navigate("LocationUpsertScreen", { id: item.id }); // ไปหน้า Edit
  };

  const handleDelete = (id: number) => {
    Alert.alert("Confirm Delete", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const res: any = await deleteLocation(id);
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
          <Text style={styles.title}>Manage Locations</Text>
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
          data={locations}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          refreshing={isFetching}
          onRefresh={refetch}
          ListEmptyComponent={<Text style={styles.emptyText}>No locations found.</Text>}
          renderItem={({ item }) => (
            <LocationCard 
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