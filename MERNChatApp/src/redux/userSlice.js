// src/redux/userSlice.js
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: JSON.parse(window?.localStorage.getItem("user")) ?? {},
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    login(state, action) {
      state.user = action.payload;
      localStorage.setItem("user", JSON.stringify(state.user));
    },
    logout(state) {
      state.user = {};
      localStorage?.removeItem("user");
    },
  },
});

export const { login, logout} = userSlice.actions;
export default userSlice.reducer;


