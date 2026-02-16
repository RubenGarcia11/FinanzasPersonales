import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface SettingsState {
    language: 'es' | 'en';
    currency: string;
    theme: 'light' | 'dark' | 'system';
    notificationsEnabled: boolean;
    biometricEnabled: boolean;
    ollamaServerUrl: string;
    ollamaModel: string;
}

const initialState: SettingsState = {
    language: 'es',
    currency: 'USD',
    theme: 'dark',
    notificationsEnabled: true,
    biometricEnabled: false,
    ollamaServerUrl: 'http://localhost:11434',
    ollamaModel: 'qwen3-vl:8b',
};

/**
 * Settings Slice
 * 
 * Manages app preferences including:
 * - Language (ES/EN)
 * - Currency preference
 * - Theme (light/dark/system)
 * - Ollama server configuration
 */
const settingsSlice = createSlice({
    name: 'settings',
    initialState,
    reducers: {
        setLanguage: (state, action: PayloadAction<'es' | 'en'>) => {
            state.language = action.payload;
        },

        setCurrency: (state, action: PayloadAction<string>) => {
            state.currency = action.payload;
        },

        setTheme: (state, action: PayloadAction<'light' | 'dark' | 'system'>) => {
            state.theme = action.payload;
        },

        setNotificationsEnabled: (state, action: PayloadAction<boolean>) => {
            state.notificationsEnabled = action.payload;
        },

        setBiometricEnabled: (state, action: PayloadAction<boolean>) => {
            state.biometricEnabled = action.payload;
        },

        setOllamaServerUrl: (state, action: PayloadAction<string>) => {
            state.ollamaServerUrl = action.payload;
        },

        setOllamaModel: (state, action: PayloadAction<string>) => {
            state.ollamaModel = action.payload;
        },

        resetSettings: () => initialState,
    },
});

export const {
    setLanguage,
    setCurrency,
    setTheme,
    setNotificationsEnabled,
    setBiometricEnabled,
    setOllamaServerUrl,
    setOllamaModel,
    resetSettings,
} = settingsSlice.actions;

export default settingsSlice.reducer;
