import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';

import { GlassCard } from '../../src/components/ui';
import { useAuth } from '../../src/providers/AuthProvider';
import { useAppSelector } from '../../src/store';

// Category emoji mapping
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
 * Dashboard Screen - Premium Design
 * 
 * Beautiful overview with gradient cards, animated stats,
 * and modern visual hierarchy.
 */
export default function DashboardScreen() {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const { user } = useAuth();
    const transactions = useAppSelector((state) => state.transactions.items);

    const [refreshing, setRefreshing] = React.useState(false);

    // Calculate totals
    const monthlyIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

    const monthlyExpenses = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    const balance = monthlyIncome - monthlyExpenses;

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(() => setRefreshing(false), 1000);
    }, []);

    return (
        <View style={styles.container}>
            {/* Premium gradient background */}
            <LinearGradient
                colors={['#0a0a12', '#1a0a2e', '#0f172a']}
                locations={[0, 0.5, 1]}
                style={StyleSheet.absoluteFill}
            />

            {/* Background orbs */}
            <View style={styles.orbContainer}>
                <View style={[styles.orb, styles.orbPurple]} />
                <View style={[styles.orb, styles.orbPink]} />
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={[
                    styles.scrollContent,
                    { paddingTop: insets.top + 20, paddingBottom: 120 }
                ]}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#a78bfa"
                    />
                }
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <Animated.View entering={FadeIn.delay(100)} style={styles.header}>
                    <View>
                        <Text style={styles.greeting}>{t('common.welcome')} 👋</Text>
                        <Text style={styles.email}>{user?.email}</Text>
                    </View>
                    <View style={styles.avatarContainer}>
                        <LinearGradient
                            colors={['#8b5cf6', '#ec4899']}
                            style={styles.avatar}
                        >
                            <Ionicons name="person" size={22} color="#ffffff" />
                        </LinearGradient>
                    </View>
                </Animated.View>

                {/* Balance Card - Premium */}
                <Animated.View entering={FadeInDown.delay(200).duration(500)}>
                    <GlassCard style={styles.balanceCard} variant="accent">
                        <Text style={styles.balanceLabel}>{t('dashboard.monthlyBalance')}</Text>

                        {/* Large balance with gradient effect simulation */}
                        <View style={styles.balanceContainer}>
                            <Text style={[styles.balanceAmount, balance < 0 && styles.negative]}>
                                €{Math.abs(balance).toFixed(2)}
                            </Text>
                            {balance >= 0 ? (
                                <View style={styles.balanceBadge}>
                                    <Ionicons name="trending-up" size={16} color="#10b981" />
                                </View>
                            ) : (
                                <View style={[styles.balanceBadge, styles.balanceBadgeNegative]}>
                                    <Ionicons name="trending-down" size={16} color="#f43f5e" />
                                </View>
                            )}
                        </View>

                        {/* Stats Row */}
                        <View style={styles.statsRow}>
                            <View style={styles.stat}>
                                <View style={styles.statIconContainer}>
                                    <Ionicons name="arrow-up-circle" size={20} color="#10b981" />
                                </View>
                                <View>
                                    <Text style={styles.statLabel}>{t('dashboard.incomes')}</Text>
                                    <Text style={styles.statIncome}>+€{monthlyIncome.toFixed(2)}</Text>
                                </View>
                            </View>

                            <View style={styles.statDivider} />

                            <View style={styles.stat}>
                                <View style={[styles.statIconContainer, styles.statIconExpense]}>
                                    <Ionicons name="arrow-down-circle" size={20} color="#f43f5e" />
                                </View>
                                <View>
                                    <Text style={styles.statLabel}>{t('dashboard.expenses')}</Text>
                                    <Text style={styles.statExpense}>-€{monthlyExpenses.toFixed(2)}</Text>
                                </View>
                            </View>
                        </View>
                    </GlassCard>
                </Animated.View>

                {/* Recent Transactions */}
                <Animated.View entering={FadeInDown.delay(350).duration(500)} style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>{t('dashboard.recentTransactions')}</Text>
                        <Text style={styles.viewAll}>{t('dashboard.viewAll')}</Text>
                    </View>

                    {transactions.length === 0 ? (
                        <GlassCard>
                            <View style={styles.emptyContainer}>
                                <Ionicons name="receipt-outline" size={48} color="rgba(255,255,255,0.3)" />
                                <Text style={styles.emptyText}>{t('transactions.noTransactions')}</Text>
                            </View>
                        </GlassCard>
                    ) : (
                        transactions.slice(0, 5).map((transaction, index) => (
                            <Animated.View
                                key={transaction.id}
                                entering={FadeInDown.delay(400 + index * 50).duration(400)}
                            >
                                <GlassCard style={styles.transactionCard}>
                                    <View style={styles.transactionRow}>
                                        {/* Category Icon */}
                                        <View style={[
                                            styles.categoryIcon,
                                            transaction.type === 'income'
                                                ? styles.categoryIconIncome
                                                : styles.categoryIconExpense
                                        ]}>
                                            <Text style={styles.categoryEmoji}>
                                                {CATEGORY_ICONS[transaction.category || 'other'] || '📦'}
                                            </Text>
                                        </View>

                                        {/* Details */}
                                        <View style={styles.transactionDetails}>
                                            <Text style={styles.transactionCategory}>
                                                {t(`categories.${transaction.category}`) || transaction.category}
                                            </Text>
                                            <Text style={styles.transactionDescription} numberOfLines={1}>
                                                {transaction.description || '-'}
                                            </Text>
                                        </View>

                                        {/* Amount */}
                                        <View style={styles.amountContainer}>
                                            <Text style={[
                                                styles.transactionAmount,
                                                transaction.type === 'income' ? styles.statIncome : styles.statExpense
                                            ]}>
                                                {transaction.type === 'income' ? '+' : '-'}€{transaction.amount.toFixed(2)}
                                            </Text>
                                        </View>
                                    </View>
                                </GlassCard>
                            </Animated.View>
                        ))
                    )}
                </Animated.View>
            </ScrollView>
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
        width: 250,
        height: 250,
        backgroundColor: '#8b5cf6',
        top: -50,
        right: -80,
        opacity: 0.12,
    },
    orbPink: {
        width: 180,
        height: 180,
        backgroundColor: '#ec4899',
        bottom: 200,
        left: -60,
        opacity: 0.08,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 28,
    },
    greeting: {
        fontSize: 30,
        fontWeight: '800',
        color: '#ffffff',
        marginBottom: 4,
    },
    email: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.5)',
    },
    avatarContainer: {
        shadowColor: '#8b5cf6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 8,
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    balanceCard: {
        marginBottom: 28,
    },
    balanceLabel: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.5)',
        marginBottom: 8,
        textAlign: 'center',
        fontWeight: '500',
        letterSpacing: 0.5,
        textTransform: 'uppercase',
    },
    balanceContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 28,
    },
    balanceAmount: {
        fontSize: 48,
        fontWeight: '800',
        color: '#ffffff',
        letterSpacing: -1,
    },
    negative: {
        color: '#f43f5e',
    },
    balanceBadge: {
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        borderRadius: 8,
        padding: 6,
        marginLeft: 12,
    },
    balanceBadgeNegative: {
        backgroundColor: 'rgba(244, 63, 94, 0.2)',
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 16,
        padding: 16,
    },
    stat: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        justifyContent: 'center',
    },
    statIconContainer: {
        backgroundColor: 'rgba(16, 185, 129, 0.15)',
        borderRadius: 10,
        padding: 8,
        marginRight: 12,
    },
    statIconExpense: {
        backgroundColor: 'rgba(244, 63, 94, 0.15)',
    },
    statDivider: {
        width: 1,
        height: 40,
        backgroundColor: 'rgba(255, 255, 255, 0.12)',
        marginHorizontal: 16,
    },
    statLabel: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.5)',
        marginBottom: 2,
    },
    statIncome: {
        fontSize: 17,
        fontWeight: '700',
        color: '#10b981',
    },
    statExpense: {
        fontSize: 17,
        fontWeight: '700',
        color: '#f43f5e',
    },
    section: {
        marginBottom: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#ffffff',
    },
    viewAll: {
        fontSize: 14,
        color: '#a78bfa',
        fontWeight: '600',
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 32,
    },
    emptyText: {
        color: 'rgba(255, 255, 255, 0.4)',
        textAlign: 'center',
        marginTop: 12,
        fontSize: 15,
    },
    transactionCard: {
        marginBottom: 10,
    },
    transactionRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    categoryIcon: {
        width: 48,
        height: 48,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    categoryIconIncome: {
        backgroundColor: 'rgba(16, 185, 129, 0.15)',
    },
    categoryIconExpense: {
        backgroundColor: 'rgba(244, 63, 94, 0.12)',
    },
    categoryEmoji: {
        fontSize: 22,
    },
    transactionDetails: {
        flex: 1,
    },
    transactionCategory: {
        fontSize: 16,
        fontWeight: '600',
        color: '#ffffff',
        textTransform: 'capitalize',
        marginBottom: 2,
    },
    transactionDescription: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.45)',
    },
    amountContainer: {
        alignItems: 'flex-end',
    },
    transactionAmount: {
        fontSize: 17,
        fontWeight: '700',
    },
});
