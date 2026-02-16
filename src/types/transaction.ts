export interface Transaction {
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
}

export interface CreateTransactionDTO {
    type: 'income' | 'expense';
    amount: number;
    currency?: string;
    category?: string;
    description?: string;
    date?: string;
    ticket_url?: string;
}

export interface UpdateTransactionDTO extends Partial<CreateTransactionDTO> {
    id: string;
}

// Expense categories
export const EXPENSE_CATEGORIES = [
    'food',
    'transport',
    'entertainment',
    'utilities',
    'healthcare',
    'shopping',
    'education',
    'travel',
    'subscriptions',
    'other',
] as const;

export type ExpenseCategory = typeof EXPENSE_CATEGORIES[number];

// Income categories
export const INCOME_CATEGORIES = [
    'salary',
    'freelance',
    'investments',
    'gifts',
    'refunds',
    'other',
] as const;

export type IncomeCategory = typeof INCOME_CATEGORIES[number];
