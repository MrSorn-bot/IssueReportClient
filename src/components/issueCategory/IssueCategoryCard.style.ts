import { StyleSheet } from "react-native";
import { COLORS } from "../../common"; // เช็ค path ให้ถูกนะครับ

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
  subTitle: {
    fontSize: 12,
    color: COLORS.gray,
    marginTop: 4,
  },
  actionContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  btnEdit: {
    marginRight: 15,
  },
});

export default styles;