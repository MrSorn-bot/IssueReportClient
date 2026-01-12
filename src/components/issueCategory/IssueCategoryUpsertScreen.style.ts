import { StyleSheet } from "react-native";
import { COLORS, SIZES } from "../../common";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLORS.primary,
    marginBottom: 20,
    textAlign: "center",
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    color: COLORS.black,
    marginBottom: 5,
    fontWeight: "500",
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: COLORS.white,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: COLORS.gray,
    borderRadius: 8,
    overflow: "hidden", // สำคัญสำหรับ Android เพื่อให้ขอบโค้งมน
    backgroundColor: COLORS.white,
  },
  errorText: {
    color: COLORS.red,
    fontSize: 12,
    marginTop: 4,
  },
  btnContainer: {
    marginTop: 30,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  btnSubmit: {
    flex: 1,
    backgroundColor: COLORS.primary,
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginLeft: 10,
  },
  btnCancel: {
    flex: 1,
    backgroundColor: COLORS.gray,
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginRight: 10,
  },
  btnText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default styles;