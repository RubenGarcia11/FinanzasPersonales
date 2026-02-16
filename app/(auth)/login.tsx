import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
} from 'react-native';
import { Link, router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
    FadeIn,
    FadeInDown,
} from 'react-native-reanimated';

import { useAuth } from '../../src/providers/AuthProvider';
import { GlassCard, GlassButton, GlassInput } from '../../src/components/ui';

/**
 * Login Screen - Premium Design
 * 
 * Features beautiful gradients, animated elements,
 * and glassmorphism components.
 */
export default function LoginScreen() {
    const { t } = useTranslation();
    const { signIn, loading } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

    const validate = () => {
        const newErrors: typeof errors = {};

        if (!email.trim()) {
            newErrors.email = t('auth.emailRequired');
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = t('auth.invalidCredentials');
        }

        if (!password) {
            newErrors.password = t('auth.passwordRequired');
        } else if (password.length < 6) {
            newErrors.password = t('auth.passwordMinLength');
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleLogin = async () => {
        if (!validate()) return;

        const { error } = await signIn(email, password);

        if (error) {
            Alert.alert(t('common.error'), error.message);
        } else {
            router.replace('/(tabs)');
        }
    };

    return (
        <View style={styles.container}>
            {/* Premium gradient background */}
            <LinearGradient
                colors={['#0a0a12', '#1a0a2e', '#0f172a']}
                locations={[0, 0.5, 1]}
                style={StyleSheet.absoluteFill}
            />

            {/* Decorative orbs */}
            <View style={styles.orbContainer}>
                <View style={[styles.orb, styles.orbPurple]} />
                <View style={[styles.orb, styles.orbPink]} />
                <View style={[styles.orb, styles.orbBlue]} />
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Header with animated entrance */}
                    <Animated.View
                        entering={FadeInDown.duration(600).delay(100)}
                        style={styles.header}
                    >
                        {/* Logo icon */}
                        <View style={styles.logoContainer}>
                            <LinearGradient
                                colors={['#8b5cf6', '#ec4899']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.logoGradient}
                            >
                                <Ionicons name="wallet" size={36} color="#ffffff" />
                            </LinearGradient>
                        </View>

                        {/* Gradient text effect simulation */}
                        <Text style={styles.title}>FinanzasApp</Text>
                        <Text style={styles.subtitle}>{t('common.welcome')}</Text>
                    </Animated.View>

                    {/* Login Card */}
                    <Animated.View entering={FadeInDown.duration(600).delay(200)}>
                        <GlassCard style={styles.card} variant="elevated">
                            <Text style={styles.cardTitle}>{t('auth.login')}</Text>

                            <GlassInput
                                label={t('auth.email')}
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoComplete="email"
                                error={errors.email}
                                icon={<Ionicons name="mail-outline" size={20} color="rgba(255,255,255,0.5)" />}
                            />

                            <GlassInput
                                label={t('auth.password')}
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                                autoComplete="password"
                                error={errors.password}
                                icon={<Ionicons name="lock-closed-outline" size={20} color="rgba(255,255,255,0.5)" />}
                            />

                            <GlassButton
                                title={t('auth.signIn')}
                                onPress={handleLogin}
                                loading={loading}
                                variant="primary"
                                size="large"
                                style={styles.button}
                            />

                            <View style={styles.divider}>
                                <View style={styles.dividerLine} />
                                <Text style={styles.dividerText}>o</Text>
                                <View style={styles.dividerLine} />
                            </View>

                            <Link href="/(auth)/register" asChild>
                                <Text style={styles.link}>
                                    {t('auth.noAccount')}{' '}
                                    <Text style={styles.linkBold}>{t('auth.signUp')}</Text>
                                </Text>
                            </Link>
                        </GlassCard>
                    </Animated.View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    orbContainer: {
        ...StyleSheet.absoluteFillObject,
        overflow: 'hidden',
    },
    orb: {
        position: 'absolute',
        borderRadius: 999,
        opacity: 0.3,
    },
    orbPurple: {
        width: 300,
        height: 300,
        backgroundColor: '#8b5cf6',
        top: -100,
        right: -100,
        opacity: 0.2,
    },
    orbPink: {
        width: 200,
        height: 200,
        backgroundColor: '#ec4899',
        bottom: 100,
        left: -50,
        opacity: 0.15,
    },
    orbBlue: {
        width: 150,
        height: 150,
        backgroundColor: '#3b82f6',
        top: '40%',
        right: -30,
        opacity: 0.1,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    logoContainer: {
        marginBottom: 20,
    },
    logoGradient: {
        width: 80,
        height: 80,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#8b5cf6',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 12,
    },
    title: {
        fontSize: 38,
        fontWeight: '800',
        color: '#ffffff',
        marginBottom: 8,
        letterSpacing: 1,
    },
    subtitle: {
        fontSize: 18,
        color: 'rgba(255, 255, 255, 0.6)',
        fontWeight: '500',
    },
    card: {
        marginBottom: 24,
    },
    cardTitle: {
        fontSize: 26,
        fontWeight: '700',
        color: '#ffffff',
        marginBottom: 28,
        textAlign: 'center',
    },
    button: {
        marginTop: 20,
        marginBottom: 20,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
    },
    dividerText: {
        color: 'rgba(255, 255, 255, 0.4)',
        paddingHorizontal: 16,
        fontSize: 14,
    },
    link: {
        color: 'rgba(255, 255, 255, 0.6)',
        textAlign: 'center',
        fontSize: 15,
    },
    linkBold: {
        color: '#a78bfa',
        fontWeight: '700',
    },
});
