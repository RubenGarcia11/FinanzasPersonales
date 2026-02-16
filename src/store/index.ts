import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';

import transactionsReducer from './slices/transactionsSlice';
import settingsReducer from './slices/settingsSlice';

const rootReducer = combineReducers({
    transactions: transactionsReducer,
    settings: settingsReducer,
});

const persistConfig = {
    key: 'root',
    version: 1,
    storage: AsyncStorage,
    whitelist: ['transactions', 'settings'], // Persist these reducers
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

/**
 * Redux Store Configuration
 * 
 * Features:
 * - Redux Toolkit with TypeScript
 * - Redux Persist for offline data persistence
 * - Typed hooks for dispatch and selector
 */
export const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                // Ignore redux-persist actions for serializable check
                ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
            },
        }),
});

export const persistor = persistStore(store);

// Infer types from store
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Typed hooks
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
