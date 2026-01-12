import { View, Text, TouchableOpacity } from "react-native";
import React from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { COLORS } from "../../common";
import styles from "./IssueCategoryCard.style";

// Interface (ถ้ามีในไฟล์รวม import มาใช้ได้เลย หรือประกาศตรงนี้ชั่วคราว)
interface issueCategoryModel {
  id: number;
  categoryName: string;
  departmentId: number;
}

type Props = {
  item: issueCategoryModel;
  deptName: string; // รับชื่อแผนกมาเป็น string เลย (Parent คำนวณมาให้)
  onEdit: (item: issueCategoryModel) => void;
  onDelete: (id: number) => void;
};

export default function IssueCategoryCard({ item, deptName, onEdit, onDelete }: Props) {
  return (
    <View style={styles.container}>
      {/* Text Info */}
      <View>
        <Text style={styles.title}>{item.categoryName}</Text>
        <Text style={styles.subTitle}>Department: {deptName}</Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        <TouchableOpacity
          onPress={() => onEdit(item)}
          style={styles.btnEdit}
        >
          <MaterialCommunityIcons
            name="pencil-outline"
            size={24}
            color={COLORS.primary}
          />
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => onDelete(item.id)}>
          <MaterialCommunityIcons
            name="trash-can-outline"
            size={24}
            color={COLORS.red}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}