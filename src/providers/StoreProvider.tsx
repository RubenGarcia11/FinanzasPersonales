import React, { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { store, persistor } from '../store';

interface StoreProviderProps {
    children: ReactNode;
}

function LoadingFallback() {
    return (
        <View style={styles.loading}>
            <ActivityIndicator size="large" color="#0ea5e9" />
        </View>
    );
}

/**
 * StoreProvider Component
 * 
 * Provides Redux store with:
 * - PersistGate for hydration from AsyncStorage
 * - Loading state during rehydration
 * 
 * @example
 * <StoreProvider>
 *   <App />
 * </StoreProvider>
 */
export function StoreProvider({ children }: StoreProviderProps) {
    return (
        <Provider store={store}>
            <PersistGate loading={<LoadingFallback />} persistor={persistor}>
                {children}
            </PersistGate>
        </Provider>
    );
}

const styles = StyleSheet.create({
    loading: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#0f0f1a',
    },
});
