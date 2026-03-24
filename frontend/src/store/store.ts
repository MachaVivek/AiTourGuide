import { configureStore } from '@reduxjs/toolkit'
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage"; // local storage
import userReducer from "../store/slices/userSlice"
import authReducer from "../store/slices/authSlice"
import { combineReducers } from "redux";

const persistConfig = {
    key: "root",
    storage,
    whitelist: ["user", "auth"], // persist user and auth
};

const rootReducer = combineReducers({
    user: userReducer,
    auth: authReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
    reducer: persistedReducer
})

export const persistor = persistStore(store);
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
