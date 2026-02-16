import React from 'react';
import { Tabs } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, {
    useAnimatedStyle,
    withSpring,
    useSharedValue,
} from 'react-native-reanimated';

/**
 * Tabs Layout - Premium Design
 * 
 * Beautiful tab bar with gradient center button,
 * animated icons, and glassmorphism effects.
 */
export default function TabsLayout() {
    const { t } = useTranslation();

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: styles.tabBar,
                tabBarBackground: () => (
                    <View style={StyleSheet.absoluteFill}>
                        {Platform.OS === 'ios' ? (
                            <BlurView
                                intensity={90}
                                tint="dark"
                                style={StyleSheet.absoluteFill}
                            />
                        ) : (
                            <View style={[StyleSheet.absoluteFill, styles.androidTabBg]} />
                        )}
                        {/* Top gradient border */}
                        <LinearGradient
                            colors={['rgba(139, 92, 246, 0.4)', 'rgba(236, 72, 153, 0.4)', 'rgba(139, 92, 246, 0.4)']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.topBorder}
                        />
                    </View>
                ),
                tabBarActiveTintColor: '#a78bfa',
                tabBarInactiveTintColor: 'rgba(255, 255, 255, 0.4)',
                tabBarLabelStyle: styles.tabLabel,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: t('dashboard.title'),
                    tabBarIcon: ({ color, size, focused }) => (
                        <View style={focused && styles.iconActive}>
                            <Ionicons
                                name={focused ? "home" : "home-outline"}
                                size={size}
                                color={color}
                            />
                        </View>
                    ),
                }}
            />
            <Tabs.Screen
                name="transactions"
                options={{
                    title: t('transactions.title'),
                    tabBarIcon: ({ color, size, focused }) => (
                        <View style={focused && styles.iconActive}>
                            <Ionicons
                                name={focused ? "list" : "list-outline"}
                                size={size}
                                color={color}
                            />
                        </View>
                    ),
                }}
            />
            <Tabs.Screen
                name="add-expense"
                options={{
                    title: '',
                    tabBarIcon: ({ focused }) => (
                        <View style={styles.addButtonContainer}>
                            <LinearGradient
                                colors={focused
                                    ? ['#a855f7', '#ec4899']
                                    : ['#8b5cf6', '#c026d3']
                                }
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={[
                                    styles.addButton,
                                    focused && styles.addButtonFocused
                                ]}
                            >
                                <Ionicons name="add" size={32} color="#ffffff" />
                            </LinearGradient>
                            {/* Glow effect */}
                            <View style={[
                                styles.addButtonGlow,
                                focused && styles.addButtonGlowActive
                            ]} />
                        </View>
                    ),
                }}
            />
            <Tabs.Screen
                name="settings"
                options={{
                    title: t('settings.title'),
                    tabBarIcon: ({ color, size, focused }) => (
                        <View style={focused && styles.iconActive}>
                            <Ionicons
                                name={focused ? "settings" : "settings-outline"}
                                size={size}
                                color={color}
                            />
                        </View>
                    ),
                }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    tabBar: {
        position: 'absolute',
        borderTopWidth: 0,
        backgroundColor: 'transparent',
        elevation: 0,
        height: Platform.OS === 'ios' ? 90 : 72,
        paddingBottom: Platform.OS === 'ios' ? 28 : 12,
    },
    androidTabBg: {
        backgroundColor: 'rgba(10, 10, 18, 0.97)',
    },
    topBorder: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 1,
    },
    tabLabel: {
        fontSize: 11,
        fontWeight: '600',
        marginTop: 2,
    },
    iconActive: {
        transform: [{ scale: 1.1 }],
    },
    addButtonContainer: {
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Platform.OS === 'ios' ? 30 : 24,
    },
    addButton: {
        width: 60,
        height: 60,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#8b5cf6',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.5,
        shadowRadius: 16,
        elevation: 12,
    },
    addButtonFocused: {
        transform: [{ scale: 1.08 }],
    },
    addButtonGlow: {
        position: 'absolute',
        width: 60,
        height: 60,
        borderRadius: 20,
        backgroundColor: '#8b5cf6',
        opacity: 0.2,
        transform: [{ scale: 1.3 }],
    },
    addButtonGlowActive: {
        opacity: 0.35,
        transform: [{ scale: 1.5 }],
    },
});
