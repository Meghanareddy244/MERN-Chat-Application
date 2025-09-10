// src/redux/reducer.js
import { combineReducers } from "@reduxjs/toolkit";

import userSlice from "./userSlice";
import groupSlice from "./groupSlice";
import messageSlice from "./messageSlice";

const rootReducer = combineReducers({
  user: userSlice,
  groups: groupSlice,
  messages: messageSlice,
});

export { rootReducer };
