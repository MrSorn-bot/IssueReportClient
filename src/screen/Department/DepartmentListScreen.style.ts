import { StyleSheet } from "react-native";
import { COLORS } from "../../common"; // ตรวจสอบ Path ให้ตรงกับโปรเจกต์ของคุณ

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  header: {
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    paddingVertical: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginLeft: 10,
    color: "#333",
  },
  formContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 10,
    alignItems: "center",
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 8,
    paddingHorizontal: 15,
    height: 50,
    borderWidth: 1,
    borderColor: "#ddd",
    marginRight: 10,
    fontSize: 16,
  },
  actionBtn: {
    width: 50,
    height: 50,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    // Shadow สำหรับ iOS
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    // Shadow สำหรับ Android
    elevation: 2,
  },
  card: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLORS.white,
    padding: 15,
    marginBottom: 10,
    borderRadius: 8,
    // แถบสีด้านซ้าย (เปลี่ยนสีได้ถ้าอยากให้ต่างจาก Location)
    borderLeftWidth: 5,
    borderLeftColor: COLORS.primary, 
    // Shadow
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardText: {
    fontSize: 16,
    color: "#333",
    fontWeight: "500",
  },
  cardActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 50,
    color: COLORS.gray,
    fontSize: 16,
  },
});

export default styles;