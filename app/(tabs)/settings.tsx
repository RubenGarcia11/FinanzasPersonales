import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';

import { GlassCard, GlassButton, GlassInput } from '../../src/components/ui';
import { useAuth } from '../../src/providers/AuthProvider';
import { useAppDispatch, useAppSelector } from '../../src/store';
import {
    setLanguage,
    setOllamaServerUrl,
    setOllamaModel,
} from '../../src/store/slices/settingsSlice';
import { changeLanguage } from '../../src/i18n';

/**
 * Settings Screen - Premium Design
 */
export default function SettingsScreen() {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const dispatch = useAppDispatch();
    const { signOut, user } = useAuth();
    const settings = useAppSelector((state) => state.settings);

    const handleLanguageChange = (lang: 'es' | 'en') => {
        dispatch(setLanguage(lang));
        changeLanguage(lang);
    };

    const handleLogout = async () => {
        await signOut();
        router.replace('/');
    };

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={['#0a0a12', '#1a0a2e', '#0f172a']}
                locations={[0, 0.5, 1]}
                style={StyleSheet.absoluteFill}
            />

            <View style={styles.orb} />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={[
                    styles.scrollContent,
                    { paddingTop: insets.top + 20, paddingBottom: 140 }
                ]}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <Animated.View entering={FadeIn.delay(100)}>
                    <Text style={styles.title}>{t('settings.title')}</Text>
                </Animated.View>

                {/* Account Section */}
                <Animated.View entering={FadeInDown.delay(150)}>
                    <GlassCard style={styles.section} variant="elevated">
                        <View style={styles.sectionHeaderRow}>
                            <View style={styles.sectionIconContainer}>
                                <Ionicons name="person" size={20} color="#a78bfa" />
                            </View>
                            <Text style={styles.sectionTitle}>Cuenta</Text>
                        </View>
                        <View style={styles.accountInfo}>
                            <LinearGradient
                                colors={['#8b5cf6', '#ec4899']}
                                style={styles.avatarLarge}
                            >
                                <Ionicons name="person" size={28} color="#ffffff" />
                            </LinearGradient>
                            <View style={styles.accountDetails}>
                                <Text style={styles.accountEmail}>{user?.email}</Text>
                                <Text style={styles.accountPlan}>Plan Gratuito</Text>
                            </View>
                        </View>
                    </GlassCard>
                </Animated.View>

                {/* Language Section */}
                <Animated.View entering={FadeInDown.delay(200)}>
                    <GlassCard style={styles.section}>
                        <View style={styles.sectionHeaderRow}>
                            <View style={[styles.sectionIconContainer, styles.iconGreen]}>
                                <Ionicons name="globe" size={20} color="#10b981" />
                            </View>
                            <Text style={styles.sectionTitle}>{t('settings.language')}</Text>
                        </View>
                        <View style={styles.languageButtons}>
                            <TouchableOpacity
                                style={[
                                    styles.languageButton,
                                    settings.language === 'es' && styles.languageButtonActive,
                                ]}
                                onPress={() => handleLanguageChange('es')}
                                activeOpacity={0.8}
                            >
                                {settings.language === 'es' && (
                                    <LinearGradient
                                        colors={['rgba(139, 92, 246, 0.2)', 'rgba(236, 72, 153, 0.15)']}
                                        style={StyleSheet.absoluteFill}
                                    />
                                )}
                                <Text style={styles.flagEmoji}>🇪🇸</Text>
                                <Text style={[
                                    styles.languageButtonText,
                                    settings.language === 'es' && styles.languageButtonTextActive,
                                ]}>
                                    Español
                                </Text>
                                {settings.language === 'es' && (
                                    <Ionicons name="checkmark-circle" size={20} color="#a78bfa" />
                                )}
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[
                                    styles.languageButton,
                                    settings.language === 'en' && styles.languageButtonActive,
                                ]}
                                onPress={() => handleLanguageChange('en')}
                                activeOpacity={0.8}
                            >
                                {settings.language === 'en' && (
                                    <LinearGradient
                                        colors={['rgba(139, 92, 246, 0.2)', 'rgba(236, 72, 153, 0.15)']}
                                        style={StyleSheet.absoluteFill}
                                    />
                                )}
                                <Text style={styles.flagEmoji}>🇺🇸</Text>
                                <Text style={[
                                    styles.languageButtonText,
                                    settings.language === 'en' && styles.languageButtonTextActive,
                                ]}>
                                    English
                                </Text>
                                {settings.language === 'en' && (
                                    <Ionicons name="checkmark-circle" size={20} color="#a78bfa" />
                                )}
                            </TouchableOpacity>
                        </View>
                    </GlassCard>
                </Animated.View>

                {/* Theme Section */}
                <Animated.View entering={FadeInDown.delay(250)}>
                    <GlassCard style={styles.section}>
                        <View style={styles.row}>
                            <View style={styles.rowLeft}>
                                <View style={[styles.sectionIconContainer, styles.iconBlue]}>
                                    <Ionicons name="moon" size={20} color="#3b82f6" />
                                </View>
                                <Text style={styles.label}>{t('settings.theme')}</Text>
                            </View>
                            <View style={styles.themeToggle}>
                                <Text style={styles.themeText}>
                                    {settings.theme === 'dark' ? '🌙 Dark' : '☀️ Light'}
                                </Text>
                            </View>
                        </View>
                    </GlassCard>
                </Animated.View>

                {/* Ollama AI Configuration */}
                <Animated.View entering={FadeInDown.delay(300)}>
                    <GlassCard style={styles.section}>
                        <View style={styles.sectionHeaderRow}>
                            <View style={[styles.sectionIconContainer, styles.iconPink]}>
                                <Ionicons name="sparkles" size={20} color="#ec4899" />
                            </View>
                            <Text style={styles.sectionTitle}>🤖 Ollama AI</Text>
                        </View>

                        <GlassInput
                            label="URL del Servidor"
                            value={settings.ollamaServerUrl}
                            onChangeText={(url) => dispatch(setOllamaServerUrl(url))}
                            placeholder="http://localhost:11434"
                            icon={<Ionicons name="server-outline" size={18} color="rgba(255,255,255,0.5)" />}
                        />

                        <GlassInput
                            label="Modelo de Visión"
                            value={settings.ollamaModel}
                            onChangeText={(model) => dispatch(setOllamaModel(model))}
                            placeholder="qwen2-vl:7b"
                            icon={<Ionicons name="hardware-chip-outline" size={18} color="rgba(255,255,255,0.5)" />}
                        />

                        <View style={styles.hintContainer}>
                            <Ionicons name="information-circle" size={16} color="rgba(255,255,255,0.35)" />
                            <Text style={styles.hint}>
                                Modelos: qwen2-vl:7b, llava:7b, bakllava
                            </Text>
                        </View>
                    </GlassCard>
                </Animated.View>

                {/* Version */}
                <Animated.View entering={FadeInDown.delay(350)}>
                    <GlassCard style={styles.section}>
                        <View style={styles.row}>
                            <View style={styles.rowLeft}>
                                <View style={[styles.sectionIconContainer, styles.iconGray]}>
                                    <Ionicons name="information-circle" size={20} color="#6b7280" />
                                </View>
                                <Text style={styles.label}>{t('settings.version')}</Text>
                            </View>
                            <View style={styles.versionBadge}>
                                <Text style={styles.versionText}>1.0.0</Text>
                            </View>
                        </View>
                    </GlassCard>
                </Animated.View>

                {/* Logout Button */}
                <Animated.View entering={FadeInDown.delay(400)}>
                    <GlassButton
                        title={t('auth.logout')}
                        onPress={handleLogout}
                        variant="danger"
                        size="large"
                        style={styles.logoutButton}
                        icon={<Ionicons name="log-out-outline" size={22} color="#ffffff" />}
                    />
                </Animated.View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    orb: {
        position: 'absolute',
        width: 180,
        height: 180,
        borderRadius: 90,
        backgroundColor: '#ec4899',
        top: 80,
        left: -60,
        opacity: 0.1,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: 20,
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        color: '#ffffff',
        marginBottom: 24,
    },
    section: {
        marginBottom: 16,
    },
    sectionHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionIconContainer: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: 'rgba(139, 92, 246, 0.15)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    iconGreen: {
        backgroundColor: 'rgba(16, 185, 129, 0.15)',
    },
    iconBlue: {
        backgroundColor: 'rgba(59, 130, 246, 0.15)',
    },
    iconPink: {
        backgroundColor: 'rgba(236, 72, 153, 0.15)',
    },
    iconGray: {
        backgroundColor: 'rgba(107, 114, 128, 0.15)',
    },
    sectionTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: 'rgba(255, 255, 255, 0.75)',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    accountInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatarLarge: {
        width: 56,
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    accountDetails: {
        flex: 1,
    },
    accountEmail: {
        fontSize: 17,
        color: '#ffffff',
        fontWeight: '600',
        marginBottom: 4,
    },
    accountPlan: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.5)',
    },
    languageButtons: {
        gap: 10,
    },
    languageButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 14,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        overflow: 'hidden',
    },
    languageButtonActive: {
        borderWidth: 1,
        borderColor: 'rgba(139, 92, 246, 0.35)',
    },
    flagEmoji: {
        fontSize: 22,
        marginRight: 12,
    },
    languageButtonText: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontWeight: '600',
        flex: 1,
        fontSize: 15,
    },
    languageButtonTextActive: {
        color: '#ffffff',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    rowLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    label: {
        fontSize: 16,
        color: '#ffffff',
        fontWeight: '500',
    },
    themeToggle: {
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 10,
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
    },
    themeText: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: '500',
    },
    hintContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 12,
    },
    hint: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.35)',
    },
    versionBadge: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
        backgroundColor: 'rgba(139, 92, 246, 0.15)',
    },
    versionText: {
        color: '#a78bfa',
        fontSize: 14,
        fontWeight: '600',
    },
    logoutButton: {
        marginTop: 16,
    },
});
