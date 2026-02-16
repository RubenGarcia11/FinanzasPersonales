import '../global.css';
import { Buffer } from 'buffer';

global.Buffer = global.Buffer || Buffer;

import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AuthProvider } from '../src/providers/AuthProvider';
import { StoreProvider } from '../src/providers/StoreProvider';
import { QueryProvider } from '../src/providers/QueryProvider';
import '../src/i18n';

/**
 * Root Layout
 * 
 * Wraps the entire app with:
 * - SafeAreaProvider
 * - GestureHandlerRootView
 * - StoreProvider (Redux)
 * - QueryProvider (TanStack Query)
 * - AuthProvider (Supabase Auth)
 */
export default function RootLayout() {
    return (
        <GestureHandlerRootView style={styles.container}>
            <SafeAreaProvider>
                <StoreProvider>
                    <QueryProvider>
                        <AuthProvider>
                            <View style={styles.container}>
                                <Stack
                                    screenOptions={{
                                        headerShown: false,
                                        contentStyle: styles.content,
                                        animation: 'fade',
                                    }}
                                >
                                    <Stack.Screen name="index" />
                                    <Stack.Screen name="(auth)" />
                                    <Stack.Screen name="(tabs)" />
                                </Stack>
                                <StatusBar style="light" />
                            </View>
                        </AuthProvider>
                    </QueryProvider>
                </StoreProvider>
            </SafeAreaProvider>
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f0f1a',
    },
    content: {
        backgroundColor: '#0f0f1a',
    },
});
