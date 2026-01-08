import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { userModel } from "../interfaces";

export const emptyUserState: userModel = {
  firstName: "", // ✅ แก้เป็นตัวใหญ่ N
  lastName: "",  // ✅ แก้เป็นตัวใหญ่ N
  id: "",
  email: "",
  role: "",
};

export const userAuthSlice = createSlice({
  name: "userAuth",
  initialState: emptyUserState,
  reducers: {
    setLoggedInUser: (state, action: PayloadAction<userModel>) => {
      // ✅ แก้การรับค่าให้ตรงกัน
      state.firstName = action.payload.firstName;
      state.lastName = action.payload.lastName;
      state.id = action.payload.id;
      state.email = action.payload.email;
      state.role = action.payload.role;
    },
    logoutUser: () => emptyUserState,
  },
});

export const { setLoggedInUser, logoutUser } = userAuthSlice.actions;
export const userAuthReducer = userAuthSlice.reducer;