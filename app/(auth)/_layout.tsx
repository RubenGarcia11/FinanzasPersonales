import { Stack } from 'expo-router';
import { StyleSheet } from 'react-native';

/**
 * Auth Layout
 * 
 * Layout for authentication screens (login, register)
 */
export default function AuthLayout() {
    return (
        <Stack
            screenOptions={{
                headerShown: false,
                contentStyle: styles.content,
                animation: 'slide_from_right',
            }}
        >
            <Stack.Screen name="login" />
            <Stack.Screen name="register" />
        </Stack>
    );
}

const styles = StyleSheet.create({
    content: {
        backgroundColor: '#0a0a12',
    },
});
