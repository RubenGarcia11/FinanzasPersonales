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
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useAuth } from '../../src/providers/AuthProvider';
import { GlassCard, GlassButton, GlassInput } from '../../src/components/ui';

/**
 * Register Screen - Premium Design
 */
export default function RegisterScreen() {
    const { t } = useTranslation();
    const { signUp, loading } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errors, setErrors] = useState<{
        email?: string;
        password?: string;
        confirmPassword?: string;
    }>({});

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

        if (password !== confirmPassword) {
            newErrors.confirmPassword = 'Las contraseñas no coinciden';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleRegister = async () => {
        if (!validate()) return;

        const { error } = await signUp(email, password);

        if (error) {
            Alert.alert(t('common.error'), error.message);
        } else {
            Alert.alert(
                t('common.success'),
                'Cuenta creada exitosamente. Por favor verifica tu correo electrónico.',
                [{ text: 'OK', onPress: () => router.replace('/(auth)/login') }]
            );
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
                    {/* Header */}
                    <Animated.View
                        entering={FadeInDown.duration(600).delay(100)}
                        style={styles.header}
                    >
                        <View style={styles.logoContainer}>
                            <LinearGradient
                                colors={['#ec4899', '#8b5cf6']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.logoGradient}
                            >
                                <Ionicons name="person-add" size={36} color="#ffffff" />
                            </LinearGradient>
                        </View>
                        <Text style={styles.title}>Crear Cuenta</Text>
                        <Text style={styles.subtitle}>{t('auth.register')}</Text>
                    </Animated.View>

                    {/* Register Card */}
                    <Animated.View entering={FadeInDown.duration(600).delay(200)}>
                        <GlassCard style={styles.card} variant="elevated">
                            <Text style={styles.cardTitle}>{t('auth.signUp')}</Text>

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
                                autoComplete="password-new"
                                error={errors.password}
                                icon={<Ionicons name="lock-closed-outline" size={20} color="rgba(255,255,255,0.5)" />}
                            />

                            <GlassInput
                                label={t('auth.confirmPassword')}
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureTextEntry
                                autoComplete="password-new"
                                error={errors.confirmPassword}
                                icon={<Ionicons name="shield-checkmark-outline" size={20} color="rgba(255,255,255,0.5)" />}
                            />

                            <GlassButton
                                title={t('auth.signUp')}
                                onPress={handleRegister}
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

                            <Link href="/(auth)/login" asChild>
                                <Text style={styles.link}>
                                    {t('auth.hasAccount')}{' '}
                                    <Text style={styles.linkBold}>{t('auth.signIn')}</Text>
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
    },
    orbPurple: {
        width: 280,
        height: 280,
        backgroundColor: '#8b5cf6',
        top: -80,
        left: -80,
        opacity: 0.18,
    },
    orbPink: {
        width: 200,
        height: 200,
        backgroundColor: '#ec4899',
        bottom: 150,
        right: -60,
        opacity: 0.12,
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
        marginBottom: 32,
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
        shadowColor: '#ec4899',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 12,
    },
    title: {
        fontSize: 34,
        fontWeight: '800',
        color: '#ffffff',
        marginBottom: 8,
        letterSpacing: 0.5,
    },
    subtitle: {
        fontSize: 17,
        color: 'rgba(255, 255, 255, 0.6)',
        fontWeight: '500',
    },
    card: {
        marginBottom: 24,
    },
    cardTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: '#ffffff',
        marginBottom: 24,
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
        color: '#f472b6',
        fontWeight: '700',
    },
});
