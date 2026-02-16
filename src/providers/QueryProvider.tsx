import React, { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            // Stale time of 5 minutes
            staleTime: 1000 * 60 * 5,
            // Cache time of 30 minutes
            gcTime: 1000 * 60 * 30,
            // Retry failed requests 2 times
            retry: 2,
            // Refetch on window focus
            refetchOnWindowFocus: false,
        },
        mutations: {
            retry: 1,
        },
    },
});

interface QueryProviderProps {
    children: ReactNode;
}

/**
 * QueryProvider Component
 * 
 * Provides TanStack Query context for:
 * - Server state management
 * - Caching and synchronization
 * - Optimistic updates
 * 
 * @example
 * <QueryProvider>
 *   <App />
 * </QueryProvider>
 */
export function QueryProvider({ children }: QueryProviderProps) {
    return (
        <QueryClientProvider client={queryClient}>
            {children}
        </QueryClientProvider>
    );
}

export { queryClient };
