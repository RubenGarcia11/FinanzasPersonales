import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Platform,
    Linking,
    Alert,
    Image,
    TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { router, useFocusEffect } from 'expo-router';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';

import { GlassCard, GlassButton, GlassInput, GlassModal } from '../../src/components/ui';
import { useAuth } from '../../src/providers/AuthProvider';
import { useAppDispatch, useAppSelector } from '../../src/store';
import { addTransaction } from '../../src/store/slices/transactionsSlice';
import { processTicketWithOllama, processPdfWithOllama, checkOllamaConnection } from '../../src/lib/ollama';
import { supabase } from '../../src/lib/supabase';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../src/types/transaction';

const CATEGORY_ICONS: Record<string, string> = {
    food: '🍔',
    transport: '🚗',
    shopping: '🛍️',
    entertainment: '🎮',
    health: '💊',
    education: '📚',
    bills: '📄',
    salary: '💰',
    investment: '📈',
    gift: '🎁',
    other: '📦',
};

/**
 * Add Expense Screen - Premium Design
 */
export default function AddExpenseScreen() {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const dispatch = useAppDispatch();
    const { user } = useAuth();
    const ollamaUrl = useAppSelector((state) => state.settings.ollamaServerUrl);
    const ollamaModel = useAppSelector((state) => state.settings.ollamaModel);

    const [type, setType] = useState<'expense' | 'income'>('expense');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('');
    const [description, setDescription] = useState('');
    const [ticketImage, setTicketImage] = useState<string | null>(null);
    const [ticketFile, setTicketFile] = useState<{ uri: string; name: string; type: 'image' | 'pdf' } | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [aiSuggestion, setAiSuggestion] = useState<{
        category?: string;
        amount?: number;
        merchant?: string;
    } | null>(null);

    const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

    useFocusEffect(
        useCallback(() => {
            return () => {
                setAmount('');
                setCategory('');
                setDescription('');
                setTicketImage(null);
                setTicketFile(null);
                setAiSuggestion(null);
                setType('expense');
                setIsProcessing(false);
                setShowCategoryModal(false);
            };
        }, [])
    );

    const pickImage = async (useCamera: boolean) => {
        const permission = useCamera
            ? await ImagePicker.requestCameraPermissionsAsync()
            : await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permission.granted) {
            Alert.alert(t('common.error'), 'Permission required');
            return;
        }

        const result = useCamera
            ? await ImagePicker.launchCameraAsync({
                mediaTypes: 'images',
                quality: 0.8,
            })
            : await ImagePicker.launchImageLibraryAsync({
                mediaTypes: 'images',
                quality: 0.8,
            });

        if (!result.canceled && result.assets[0]) {
            const imageUri = result.assets[0].uri;
            setTicketImage(imageUri);
            setTicketFile({ uri: imageUri, name: 'ticket.jpg', type: 'image' });
        }
    };

    const pickDocument = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: ['application/pdf', 'image/*'],
                copyToCacheDirectory: true,
            });

            if (!result.canceled && result.assets[0]) {
                const file = result.assets[0];
                const isPdf = file.mimeType === 'application/pdf' || file.name?.endsWith('.pdf');

                if (isPdf) {
                    setTicketFile({ uri: file.uri, name: file.name || 'document.pdf', type: 'pdf' });
                    setTicketImage(null);
                } else {
                    setTicketImage(file.uri);
                    setTicketFile({ uri: file.uri, name: file.name || 'image.jpg', type: 'image' });
                }
            }
        } catch (error) {
            console.error('Document picker error:', error);
            Alert.alert(t('common.error'), 'Error al seleccionar archivo');
        }
    };

    const processTicket = async (fileUri: string, fileType: 'image' | 'pdf') => {
        setIsProcessing(true);

        try {
            const isConnected = await checkOllamaConnection(ollamaUrl);

            if (!isConnected) {
                Alert.alert(
                    t('common.error'),
                    `No se pudo conectar al servidor Ollama en ${ollamaUrl}. Por favor verifica que el servidor esté en ejecución.`
                );
                setIsProcessing(false);
                return;
            }

            const result = fileType === 'pdf'
                ? await processPdfWithOllama(fileUri, ollamaUrl, ollamaModel)
                : await processTicketWithOllama(fileUri, ollamaUrl, ollamaModel);

            if (fileType === 'pdf' && result.confidence < 0.2) {
                Alert.alert(
                    t('common.warning'),
                    'Este PDF parece ser una imagen escaneada y no se pudo leer el texto.'
                );
            }

            setAiSuggestion({
                category: result.category,
                amount: result.amount ?? undefined,
                merchant: result.merchant ?? undefined,
            });

            if (result.amount) setAmount(result.amount.toString());
            if (result.category) setCategory(result.category);
            if (result.merchant) setDescription(result.merchant);

            Alert.alert(
                t('tickets.detected'),
                `${t('tickets.aiSuggestion')}:\n• Categoría: ${result.category}\n• Monto: €${result.amount || 'N/A'}\n• Comercio: ${result.merchant || 'N/A'}`,
                [{ text: 'OK' }]
            );
        } catch (error) {
            console.error('Ticket processing error:', error);
            Alert.alert(t('common.error'), error instanceof Error ? error.message : 'Error processing ticket');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleSave = async () => {
        if (!amount || parseFloat(amount) <= 0) {
            Alert.alert(t('common.error'), t('transactions.amount') + ' ' + t('auth.emailRequired').toLowerCase());
            return;
        }

        if (!user) {
            Alert.alert(t('common.error'), 'User not authenticated');
            return;
        }

        try {
            let ticketUrl: string | null = null;
            if (ticketFile) {
                const isPdf = ticketFile.type === 'pdf';
                const extension = isPdf ? 'pdf' : 'jpg';
                const fileName = `${user.id}/${Date.now()}.${extension}`;

                const response = await fetch(ticketFile.uri);
                const blob = await response.blob();

                const { error: uploadError } = await supabase.storage
                    .from('tickets')
                    .upload(fileName, blob, {
                        contentType: isPdf ? 'application/pdf' : 'image/jpeg'
                    });

                if (!uploadError) {
                    const { data: urlData } = supabase.storage
                        .from('tickets')
                        .getPublicUrl(fileName);
                    ticketUrl = urlData.publicUrl;
                }
            }

            const transaction = {
                id: crypto.randomUUID(),
                user_id: user.id,
                type,
                amount: parseFloat(amount),
                currency: 'EUR',
                category: category || 'other',
                description: description || null,
                date: new Date().toISOString(),
                ticket_url: ticketUrl,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            };

            dispatch(addTransaction(transaction));

            const { error } = await supabase.from('transactions').insert(transaction);
            if (error) console.warn('Supabase sync error:', error);

            Alert.alert(t('common.success'), 'Transacción guardada', [
                { text: 'OK', onPress: () => router.replace('/') }
            ]);
        } catch (error) {
            console.error('Save error:', error);
            Alert.alert(t('common.error'), 'Error saving transaction');
        }
    };

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={['#0a0a12', '#1a0a2e', '#0f172a']}
                locations={[0, 0.5, 1]}
                style={StyleSheet.absoluteFill}
            />

            <View style={styles.orbContainer}>
                <View style={[styles.orb, styles.orbPurple]} />
                <View style={[styles.orb, styles.orbPink]} />
            </View>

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
                    <Text style={styles.title}>
                        {type === 'expense' ? t('transactions.addExpense') : t('transactions.addIncome')}
                    </Text>
                </Animated.View>

                {/* Type Toggle - Premium Design */}
                <Animated.View entering={FadeInDown.delay(150)} style={styles.toggleWrapper}>
                    <View style={styles.toggleContainer}>
                        <TouchableOpacity
                            style={[styles.toggleButton, type === 'expense' && styles.toggleButtonActive]}
                            onPress={() => setType('expense')}
                            activeOpacity={0.8}
                        >
                            {type === 'expense' && (
                                <LinearGradient
                                    colors={['#f43f5e', '#fb7185']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={styles.toggleGradient}
                                />
                            )}
                            <Ionicons
                                name="arrow-down-circle"
                                size={20}
                                color={type === 'expense' ? '#ffffff' : 'rgba(255,255,255,0.5)'}
                            />
                            <Text style={[styles.toggleText, type === 'expense' && styles.toggleTextActive]}>
                                {t('transactions.expense')}
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.toggleButton, type === 'income' && styles.toggleButtonActive]}
                            onPress={() => setType('income')}
                            activeOpacity={0.8}
                        >
                            {type === 'income' && (
                                <LinearGradient
                                    colors={['#10b981', '#34d399']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={styles.toggleGradient}
                                />
                            )}
                            <Ionicons
                                name="arrow-up-circle"
                                size={20}
                                color={type === 'income' ? '#ffffff' : 'rgba(255,255,255,0.5)'}
                            />
                            <Text style={[styles.toggleText, type === 'income' && styles.toggleTextActive]}>
                                {t('transactions.income')}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>

                {/* Ticket Scanner Section */}
                <Animated.View entering={FadeInDown.delay(200)}>
                    <GlassCard style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <Ionicons name="scan" size={20} color="#a78bfa" />
                            <Text style={styles.sectionTitle}>{t('tickets.scanTicket')}</Text>
                        </View>

                        {ticketImage ? (
                            <View style={styles.imagePreview}>
                                <Image source={{ uri: ticketImage }} style={styles.ticketImage} />
                                <TouchableOpacity
                                    style={styles.removeImage}
                                    onPress={() => {
                                        setTicketImage(null);
                                        setTicketFile(null);
                                        setAiSuggestion(null);
                                    }}
                                >
                                    <Ionicons name="close" size={18} color="#ffffff" />
                                </TouchableOpacity>
                            </View>
                        ) : ticketFile?.type === 'pdf' ? (
                            <View style={styles.pdfPreview}>
                                <View style={styles.pdfIconContainer}>
                                    <Ionicons name="document" size={28} color="#f43f5e" />
                                </View>
                                <Text style={styles.pdfName} numberOfLines={1}>{ticketFile.name}</Text>
                                <TouchableOpacity
                                    style={styles.removeImagePdf}
                                    onPress={() => {
                                        setTicketFile(null);
                                        setAiSuggestion(null);
                                    }}
                                >
                                    <Ionicons name="close" size={18} color="#ffffff" />
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <View style={styles.scanButtonsContainer}>
                                <View style={styles.scanButtons}>
                                    <TouchableOpacity
                                        style={styles.scanButton}
                                        onPress={() => pickImage(true)}
                                        activeOpacity={0.8}
                                    >
                                        <LinearGradient
                                            colors={['rgba(139, 92, 246, 0.2)', 'rgba(139, 92, 246, 0.1)']}
                                            style={styles.scanButtonGradient}
                                        >
                                            <Ionicons name="camera" size={28} color="#a78bfa" />
                                            <Text style={styles.scanButtonText}>{t('tickets.takePhoto')}</Text>
                                        </LinearGradient>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.scanButton}
                                        onPress={() => pickImage(false)}
                                        activeOpacity={0.8}
                                    >
                                        <LinearGradient
                                            colors={['rgba(236, 72, 153, 0.2)', 'rgba(236, 72, 153, 0.1)']}
                                            style={styles.scanButtonGradient}
                                        >
                                            <Ionicons name="images" size={28} color="#f472b6" />
                                            <Text style={styles.scanButtonText}>{t('tickets.fromGallery')}</Text>
                                        </LinearGradient>
                                    </TouchableOpacity>
                                </View>
                                <TouchableOpacity
                                    style={styles.pdfButtonContainer}
                                    onPress={pickDocument}
                                    activeOpacity={0.8}
                                >
                                    <View style={styles.pdfButtonInner}>
                                        <Ionicons name="document-attach" size={22} color="#fb7185" />
                                        <Text style={styles.pdfButtonText}>PDF / Archivo</Text>
                                    </View>
                                </TouchableOpacity>
                            </View>
                        )}

                        {ticketFile && !aiSuggestion && (
                            <GlassButton
                                title="✨ Extraer Datos con IA"
                                onPress={() => processTicket(ticketFile.uri, ticketFile.type)}
                                loading={isProcessing}
                                variant="primary"
                                style={{ marginTop: 16 }}
                            />
                        )}

                        {aiSuggestion && (
                            <View style={styles.aiSuggestion}>
                                <View style={styles.aiHeader}>
                                    <Ionicons name="sparkles" size={18} color="#a78bfa" />
                                    <Text style={styles.aiLabel}>{t('tickets.aiSuggestion')}</Text>
                                </View>
                                <Text style={styles.aiText}>
                                    {aiSuggestion.category} • €{aiSuggestion.amount} • {aiSuggestion.merchant}
                                </Text>
                            </View>
                        )}
                    </GlassCard>
                </Animated.View>

                {/* Amount Input */}
                <Animated.View entering={FadeInDown.delay(250)}>
                    <GlassInput
                        label={t('transactions.amount')}
                        value={amount}
                        onChangeText={setAmount}
                        keyboardType="decimal-pad"
                        placeholder="0.00"
                        icon={<Text style={styles.euroIcon}>€</Text>}
                    />
                </Animated.View>

                {/* Category Selection */}
                <Animated.View entering={FadeInDown.delay(300)}>
                    <TouchableOpacity onPress={() => setShowCategoryModal(true)} activeOpacity={0.8}>
                        <GlassInput
                            label={t('transactions.category')}
                            value={category ? `${CATEGORY_ICONS[category] || '📦'} ${t(`categories.${category}`)}` : ''}
                            editable={false}
                            placeholder={t('transactions.category')}
                            icon={<Ionicons name="grid-outline" size={20} color="rgba(255,255,255,0.5)" />}
                        />
                    </TouchableOpacity>
                </Animated.View>

                {/* Description Input */}
                <Animated.View entering={FadeInDown.delay(350)}>
                    <GlassInput
                        label={t('transactions.description')}
                        value={description}
                        onChangeText={setDescription}
                        multiline
                        placeholder={t('transactions.description')}
                        icon={<Ionicons name="text-outline" size={20} color="rgba(255,255,255,0.5)" />}
                    />
                </Animated.View>

                {/* Save Button */}
                <Animated.View entering={FadeInDown.delay(400)}>
                    <GlassButton
                        title={t('common.save')}
                        onPress={handleSave}
                        variant="primary"
                        size="large"
                        style={styles.saveButton}
                        icon={<Ionicons name="checkmark-circle" size={22} color="#ffffff" />}
                    />
                </Animated.View>
            </ScrollView>

            {/* Category Modal */}
            <GlassModal
                visible={showCategoryModal}
                onClose={() => setShowCategoryModal(false)}
            >
                <Text style={styles.modalTitle}>{t('transactions.category')}</Text>
                <ScrollView style={styles.categoryList} showsVerticalScrollIndicator={false}>
                    {categories.map((cat) => (
                        <TouchableOpacity
                            key={cat}
                            style={[styles.categoryItem, category === cat && styles.categoryItemActive]}
                            onPress={() => {
                                setCategory(cat);
                                setShowCategoryModal(false);
                            }}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.categoryEmoji}>{CATEGORY_ICONS[cat] || '📦'}</Text>
                            <Text style={[styles.categoryText, category === cat && styles.categoryTextActive]}>
                                {t(`categories.${cat}`)}
                            </Text>
                            {category === cat && (
                                <Ionicons name="checkmark-circle" size={22} color="#a78bfa" />
                            )}
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </GlassModal>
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
        width: 200,
        height: 200,
        backgroundColor: '#8b5cf6',
        top: 100,
        right: -80,
        opacity: 0.1,
    },
    orbPink: {
        width: 150,
        height: 150,
        backgroundColor: '#ec4899',
        bottom: 200,
        left: -50,
        opacity: 0.08,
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
    toggleWrapper: {
        marginBottom: 24,
    },
    toggleContainer: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderRadius: 16,
        padding: 6,
    },
    toggleButton: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 8,
        overflow: 'hidden',
    },
    toggleButtonActive: {
        overflow: 'hidden',
    },
    toggleGradient: {
        ...StyleSheet.absoluteFillObject,
    },
    toggleText: {
        color: 'rgba(255, 255, 255, 0.5)',
        fontWeight: '600',
        fontSize: 15,
    },
    toggleTextActive: {
        color: '#ffffff',
    },
    section: {
        marginBottom: 16,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#ffffff',
    },
    scanButtonsContainer: {
        gap: 12,
    },
    scanButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    scanButton: {
        flex: 1,
        borderRadius: 16,
        overflow: 'hidden',
    },
    scanButtonGradient: {
        paddingVertical: 24,
        alignItems: 'center',
        gap: 10,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 16,
    },
    scanButtonText: {
        color: 'rgba(255, 255, 255, 0.8)',
        fontWeight: '600',
        fontSize: 13,
    },
    pdfButtonContainer: {
        borderWidth: 1,
        borderColor: 'rgba(244, 63, 94, 0.3)',
        borderRadius: 12,
        borderStyle: 'dashed',
    },
    pdfButtonInner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        paddingVertical: 14,
    },
    pdfButtonText: {
        color: 'rgba(255, 255, 255, 0.7)',
        fontWeight: '600',
    },
    imagePreview: {
        position: 'relative',
        borderRadius: 16,
        overflow: 'hidden',
    },
    ticketImage: {
        width: '100%',
        height: 200,
        borderRadius: 16,
        resizeMode: 'cover',
    },
    removeImage: {
        position: 'absolute',
        top: 12,
        right: 12,
        width: 32,
        height: 32,
        borderRadius: 10,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    pdfPreview: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(244, 63, 94, 0.1)',
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(244, 63, 94, 0.2)',
    },
    pdfIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: 'rgba(244, 63, 94, 0.15)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    pdfName: {
        color: '#ffffff',
        fontSize: 15,
        flex: 1,
        fontWeight: '500',
    },
    removeImagePdf: {
        width: 32,
        height: 32,
        borderRadius: 10,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    aiSuggestion: {
        marginTop: 16,
        padding: 16,
        backgroundColor: 'rgba(139, 92, 246, 0.15)',
        borderRadius: 14,
        borderWidth: 1,
        borderColor: 'rgba(139, 92, 246, 0.25)',
    },
    aiHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    aiLabel: {
        fontSize: 13,
        color: '#a78bfa',
        fontWeight: '600',
    },
    aiText: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: '500',
    },
    euroIcon: {
        fontSize: 20,
        color: 'rgba(255, 255, 255, 0.5)',
        fontWeight: '700',
    },
    saveButton: {
        marginTop: 28,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: '#ffffff',
        marginBottom: 20,
        textAlign: 'center',
    },
    categoryList: {
        maxHeight: 350,
    },
    categoryItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 14,
        marginBottom: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
    },
    categoryItemActive: {
        backgroundColor: 'rgba(139, 92, 246, 0.2)',
        borderWidth: 1,
        borderColor: 'rgba(139, 92, 246, 0.35)',
    },
    categoryEmoji: {
        fontSize: 22,
        marginRight: 14,
    },
    categoryText: {
        color: 'rgba(255, 255, 255, 0.75)',
        fontSize: 16,
        flex: 1,
        fontWeight: '500',
    },
    categoryTextActive: {
        color: '#ffffff',
        fontWeight: '600',
    },
});
