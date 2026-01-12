import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import React from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { COLORS } from "../../common";
import { locationModel } from "../../interfaces"; // เช็ค path interface ให้ถูกนะครับ

type Props = {
  item: locationModel;
  onEdit: (item: locationModel) => void;
  onDelete: (id: number) => void;
};

export default function LocationCard({ item, onEdit, onDelete }: Props) {
  return (
    <View style={styles.container}>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{item.name}</Text>
      </View>

      <View style={styles.actionContainer}>
        <TouchableOpacity onPress={() => onEdit(item)} style={styles.btnAction}>
          <MaterialCommunityIcons name="pencil-outline" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => onDelete(item.id)} style={styles.btnAction}>
          <MaterialCommunityIcons name="trash-can-outline" size={24} color={COLORS.red} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLORS.white,
    padding: 15,
    marginBottom: 10,
    borderRadius: 8,
    borderLeftWidth: 5,
    borderLeftColor: COLORS.primary,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  title: {
    fontSize: 16,
    color: "#333",
    fontWeight: "500",
  },
  actionContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  btnAction: {
    marginLeft: 15,
  },
});