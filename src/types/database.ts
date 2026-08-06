export type TransactionType = "income" | "expense";

export type PaymentMethod =
  | "cash"
  | "card"
  | "bank_transfer"
  | "other";

export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  currency: string;
  created_at: string;
}

export interface Category {
  id: string;
  user_id: string;
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
  is_default: boolean;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  category_id: string;
  amount: number;
  type: TransactionType;
  description: string | null;
  date: string;
  payment_method: PaymentMethod;
  created_at: string;
  category?: Category;
}

export interface Budget {
  id: string;
  user_id: string;
  category_id: string;
  amount: number;
  month: number;
  year: number;
  created_at: string;
  category?: Category;
  spent?: number;
}

export interface DashboardStats {
  balance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  budgets: BudgetProgress[];
  expensesByCategory: CategoryExpense[];
  monthlyTrend: MonthlyTrend[];
}

export interface BudgetProgress {
  id: string;
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
  amount: number;
  spent: number;
  remaining: number;
  percentage: number;
}

export interface CategoryExpense {
  name: string;
  value: number;
  color: string;
  icon: string;
}

export interface MonthlyTrend {
  /** Display label (may be English from server; prefer monthIndex + i18n) */
  month: string;
  /** 1–12 for locale-aware labels */
  monthIndex: number;
  income: number;
  expense: number;
}

export interface ActionResult<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}
