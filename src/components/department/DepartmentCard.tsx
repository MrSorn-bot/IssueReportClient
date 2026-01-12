import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import React from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { COLORS } from "../../common";

// Interface
interface departmentModel {
  id: number;
  name: string;
  contactInfo: string;
}

type Props = {
  item: departmentModel;
  onEdit: (item: departmentModel) => void;
  onDelete: (id: number) => void;
};

export default function DepartmentCard({ item, onEdit, onDelete }: Props) {
  return (
    <View style={styles.container}>
      {/* Info Section */}
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{item.name}</Text>
        <Text style={styles.subTitle}>Contact: {item.contactInfo || "-"}</Text>
      </View>

      {/* Action Buttons */}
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
    // Style ให้เหมือน IssueCategory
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
  subTitle: {
    fontSize: 12,
    color: COLORS.gray,
    marginTop: 4,
  },
  actionContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  btnAction: {
    marginLeft: 15,
  },
});