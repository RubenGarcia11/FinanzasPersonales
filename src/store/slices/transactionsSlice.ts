import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Transaction } from '../../types/transaction';

interface TransactionsState {
    items: Transaction[];
    lastSynced: string | null;
    isOffline: boolean;
    pendingSync: string[]; // IDs of transactions pending sync
}

const initialState: TransactionsState = {
    items: [],
    lastSynced: null,
    isOffline: false,
    pendingSync: [],
};

/**
 * Transactions Slice
 * 
 * Manages local transaction state with:
 * - CRUD operations for transactions
 * - Offline support with pending sync tracking
 * - Optimistic updates
 */
const transactionsSlice = createSlice({
    name: 'transactions',
    initialState,
    reducers: {
        setTransactions: (state, action: PayloadAction<Transaction[]>) => {
            state.items = action.payload;
            state.lastSynced = new Date().toISOString();
        },

        addTransaction: (state, action: PayloadAction<Transaction>) => {
            state.items.unshift(action.payload);
            if (state.isOffline) {
                state.pendingSync.push(action.payload.id);
            }
        },

        updateTransaction: (state, action: PayloadAction<Transaction>) => {
            const index = state.items.findIndex(t => t.id === action.payload.id);
            if (index !== -1) {
                state.items[index] = action.payload;
                if (state.isOffline && !state.pendingSync.includes(action.payload.id)) {
                    state.pendingSync.push(action.payload.id);
                }
            }
        },

        deleteTransaction: (state, action: PayloadAction<string>) => {
            state.items = state.items.filter(t => t.id !== action.payload);
            state.pendingSync = state.pendingSync.filter(id => id !== action.payload);
        },

        setOfflineStatus: (state, action: PayloadAction<boolean>) => {
            state.isOffline = action.payload;
        },

        clearPendingSync: (state) => {
            state.pendingSync = [];
            state.lastSynced = new Date().toISOString();
        },

        markAsSynced: (state, action: PayloadAction<string>) => {
            state.pendingSync = state.pendingSync.filter(id => id !== action.payload);
        },
    },
});

export const {
    setTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    setOfflineStatus,
    clearPendingSync,
    markAsSynced,
} = transactionsSlice.actions;

export default transactionsSlice.reducer;
