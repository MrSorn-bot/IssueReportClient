import * as Yup from "yup";

// ✅ แก้ไข LoginSchema: เปลี่ยน username -> email
export const LoginSchema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email format") // เช็คว่าเป็นรูปแบบอีเมล
    .required("Email is required"),
  password: Yup.string()
    .required("Password is required"),
});

// ✅ RegisterSchema (อันนี้คุณแก้มาถูกแล้วครับ ผมจัดระเบียบให้)
export const RegisterSchema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),
  firstname: Yup.string().required("First name is required"),
  lastname: Yup.string().required("Last name is required"),
  password: Yup.string()
    .min(3, "Password must be at least 3 characters") // แก้ข้อความเตือนให้ตรงกับ logic
    .required("Password is required"),
  role: Yup.string().required("Role is required"),
});