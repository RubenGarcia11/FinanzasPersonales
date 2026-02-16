import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';
import { Database } from '../types/database';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Missing Supabase environment variables');
}

// Custom storage for web that uses localStorage
const webStorage = {
    getItem: (key: string) => {
        if (typeof window === 'undefined') return null;
        return Promise.resolve(localStorage.getItem(key));
    },
    setItem: (key: string, value: string) => {
        if (typeof window === 'undefined') return;
        return Promise.resolve(localStorage.setItem(key, value));
    },
    removeItem: (key: string) => {
        if (typeof window === 'undefined') return;
        return Promise.resolve(localStorage.removeItem(key));
    },
};

// Use AsyncStorage for native, localStorage for web
const storage = Platform.OS === 'web' ? webStorage : AsyncStorage;

/**
 * Supabase Client Configuration
 * 
 * Configured with:
 * - AsyncStorage for persistent sessions (native)
 * - localStorage for web
 * - Auto-refresh tokens
 * - Persistent sessions across app restarts
 */
export const supabase = createClient<Database>(
    SUPABASE_URL,
    SUPABASE_ANON_KEY,
    {
        auth: {
            storage: storage as any,
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: Platform.OS === 'web',
        },
    }
);

/**
 * Helper function to get the current user's ID
 */
export async function getCurrentUserId(): Promise<string | null> {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.user?.id ?? null;
}

/**
 * Helper function to check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
    const { data: { session } } = await supabase.auth.getSession();
    return session !== null;
}
