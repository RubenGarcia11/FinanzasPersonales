export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[];

export interface Database {
    public: {
        Tables: {
            transactions: {
                Row: {
                    id: string;
                    user_id: string;
                    type: 'income' | 'expense';
                    amount: number;
                    currency: string;
                    category: string | null;
                    description: string | null;
                    date: string;
                    ticket_url: string | null;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    user_id: string;
                    type: 'income' | 'expense';
                    amount: number;
                    currency?: string;
                    category?: string | null;
                    description?: string | null;
                    date?: string;
                    ticket_url?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    user_id?: string;
                    type?: 'income' | 'expense';
                    amount?: number;
                    currency?: string;
                    category?: string | null;
                    description?: string | null;
                    date?: string;
                    ticket_url?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
            };
        };
        Views: {};
        Functions: {};
        Enums: {};
    };
}
