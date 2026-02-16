import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';

import { GlassCard } from '../../src/components/ui';
import { useAppSelector } from '../../src/store';
import { Transaction } from '../../src/types/transaction';

// Category to color mapping
const CATEGORY_COLORS: Record<string, string> = {
    food: '#f97316',
    transport: '#3b82f6',
    shopping: '#ec4899',
    entertainment: '#8b5cf6',
    health: '#10b981',
    education: '#06b6d4',
    bills: '#eab308',
    salary: '#22c55e',
    investment: '#6366f1',
    gift: '#f472b6',
    other: '#6b7280',
};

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
 * Transactions Screen - Premium Design
 */
export default function TransactionsScreen() {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const transactions = useAppSelector((state) => state.transactions.items);

    const formatRelativeDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Hoy';
        if (diffDays === 1) return 'Ayer';
        if (diffDays < 7) return `Hace ${diffDays} días`;
        return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
    };

    const renderTransaction = ({ item, index }: { item: Transaction; index: number }) => {
        const categoryColor = CATEGORY_COLORS[item.category || 'other'] || CATEGORY_COLORS.other;

        return (
            <Animated.View entering={FadeInDown.delay(100 + index * 40).duration(400)}>
                <GlassCard style={styles.card}>
                    <View style={styles.row}>
                        {/* Category Icon with color */}
                        <View style={[
                            styles.iconContainer,
                            { backgroundColor: `${categoryColor}20` }
                        ]}>
                            <Text style={styles.icon}>
                                {CATEGORY_ICONS[item.category || 'other'] || '📦'}
                            </Text>
                        </View>

                        {/* Transaction details */}
                        <View style={styles.details}>
                            <Text style={styles.category}>
                                {t(`categories.${item.category}`) || item.category}
                            </Text>
                            <Text style={styles.description} numberOfLines={1}>
                                {item.description || '-'}
                            </Text>
                            <Text style={styles.date}>
                                {formatRelativeDate(item.date)}
                            </Text>
                        </View>

                        {/* Ticket button */}
                        {item.ticket_url && (
                            <TouchableOpacity
                                onPress={() => Linking.openURL(item.ticket_url!)}
                                style={styles.ticketButton}
                                activeOpacity={0.7}
                            >
                                <Ionicons name="document-text-outline" size={20} color="#a78bfa" />
                            </TouchableOpacity>
                        )}

                        {/* Amount */}
                        <View style={styles.amountContainer}>
                            <Text style={[
                                styles.amount,
                                item.type === 'income' ? styles.income : styles.expense
                            ]}>
                                {item.type === 'income' ? '+' : '-'}€{item.amount.toFixed(2)}
                            </Text>
                        </View>
                    </View>
                </GlassCard>
            </Animated.View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Premium gradient background */}
            <LinearGradient
                colors={['#0a0a12', '#1a0a2e', '#0f172a']}
                locations={[0, 0.5, 1]}
                style={StyleSheet.absoluteFill}
            />

            {/* Background orb */}
            <View style={styles.orb} />

            {/* Header */}
            <Animated.View
                entering={FadeIn.delay(100)}
                style={[styles.header, { paddingTop: insets.top + 20 }]}
            >
                <Text style={styles.title}>{t('transactions.title')}</Text>
                <View style={styles.countBadge}>
                    <Text style={styles.countText}>{transactions.length}</Text>
                </View>
            </Animated.View>

            <FlatList
                data={transactions}
                renderItem={renderTransaction}
                keyExtractor={(item) => item.id}
                contentContainerStyle={[
                    styles.listContent,
                    { paddingBottom: 120 }
                ]}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <Animated.View entering={FadeInDown.delay(200)}>
                        <GlassCard style={styles.emptyCard}>
                            <View style={styles.emptyContent}>
                                <Ionicons name="wallet-outline" size={56} color="rgba(255,255,255,0.2)" />
                                <Text style={styles.emptyTitle}>Sin transacciones</Text>
                                <Text style={styles.emptyText}>{t('transactions.noTransactions')}</Text>
                            </View>
                        </GlassCard>
                    </Animated.View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    orb: {
        position: 'absolute',
        width: 200,
        height: 200,
        borderRadius: 100,
        backgroundColor: '#8b5cf6',
        top: 50,
        right: -80,
        opacity: 0.1,
    },
    header: {
        paddingHorizontal: 20,
        paddingBottom: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        color: '#ffffff',
    },
    countBadge: {
        backgroundColor: 'rgba(139, 92, 246, 0.25)',
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(139, 92, 246, 0.35)',
    },
    countText: {
        color: '#a78bfa',
        fontWeight: '700',
        fontSize: 14,
    },
    listContent: {
        padding: 20,
        paddingTop: 8,
    },
    card: {
        marginBottom: 12,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        width: 52,
        height: 52,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    icon: {
        fontSize: 24,
    },
    details: {
        flex: 1,
        marginRight: 8,
    },
    category: {
        fontSize: 16,
        fontWeight: '600',
        color: '#ffffff',
        textTransform: 'capitalize',
    },
    description: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.45)',
        marginTop: 2,
    },
    date: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.35)',
        marginTop: 3,
    },
    ticketButton: {
        padding: 10,
        marginRight: 8,
        backgroundColor: 'rgba(139, 92, 246, 0.15)',
        borderRadius: 12,
    },
    amountContainer: {
        minWidth: 90,
        alignItems: 'flex-end',
    },
    amount: {
        fontSize: 17,
        fontWeight: '700',
    },
    income: {
        color: '#10b981',
    },
    expense: {
        color: '#f43f5e',
    },
    emptyCard: {
        marginTop: 60,
    },
    emptyContent: {
        alignItems: 'center',
        paddingVertical: 40,
    },
    emptyTitle: {
        color: '#ffffff',
        fontSize: 18,
        fontWeight: '600',
        marginTop: 16,
    },
    emptyText: {
        color: 'rgba(255, 255, 255, 0.4)',
        textAlign: 'center',
        marginTop: 8,
        fontSize: 14,
    },
});
