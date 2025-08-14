import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { apiSlice } from "./ApiSlice/apiSlice";
import authReducer from "./authSlice";
import { setupListeners } from "@reduxjs/toolkit/query";
import themeReducer from "./themeSlice";

import storage from "redux-persist/lib/storage"; 
import { persistReducer, persistStore } from "redux-persist";
// persist config for the auth slice
const persistConfig = {
  key: "auth",
  storage,
  whitelist: ["user"],
};

const persistedAuthReducer = persistReducer(persistConfig, authReducer);

// persist config for theme slice
const themePersistConfig = {
  key: "theme",
  storage,
  whitelist: ["mode"],
};
const persistedThemeReducer = persistReducer(themePersistConfig, themeReducer);


// combine all reducers
const rootReducer = combineReducers({
  [apiSlice.reducerPath]: apiSlice.reducer,
  auth: persistedAuthReducer,
  theme: persistedThemeReducer,
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, 
    }).concat(apiSlice.middleware),
});

setupListeners(store.dispatch);

export const persistor = persistStore(store);
