import { View, Text, StyleSheet } from "react-native";
import React from "react";
// import { } from "../components/home";  <-- ลบอันนี้ออกก่อน กัน error
import { COLORS, SIZES } from "../common";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>
      <View style={styles.container}>
        <View style={styles.searchContainer}>
            <Text style={{ fontSize: 20, color: 'black' }}>
                Home Screen Works! ✅
            </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingLeft: SIZES.small / 2,
    backgroundColor: COLORS.white,
  },
  searchContainer: {
    margin: SIZES.xSmall,
    flexDirection: "row",
    justifyContent: "center", // จัดกลางให้อ่านง่าย
    alignItems: "center",
  },
});