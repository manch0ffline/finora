import type { PaymentMethod, TransactionType } from "@/types/database";

export const APP_NAME = "Finora";
export const APP_DESCRIPTION = "Personal Finance Dashboard — track income, expenses, and budgets with clarity.";

export const CURRENCIES = [
  { code: "USD", symbol: "$", label: "US Dollar" },
  { code: "EUR", symbol: "€", label: "Euro" },
  { code: "GBP", symbol: "£", label: "British Pound" },
  { code: "RUB", symbol: "₽", label: "Russian Ruble" },
  { code: "UAH", symbol: "₴", label: "Ukrainian Hryvnia" },
  { code: "KZT", symbol: "₸", label: "Kazakhstani Tenge" },
  { code: "PLN", symbol: "zł", label: "Polish Zloty" },
] as const;

export const PAYMENT_METHODS: {
  value: PaymentMethod;
  label: string;
}[] = [
  { value: "cash", label: "Cash" },
  { value: "card", label: "Card" },
  { value: "bank_transfer", label: "Bank transfer" },
  { value: "other", label: "Other" },
];

export const TRANSACTION_TYPES: {
  value: TransactionType;
  label: string;
}[] = [
  { value: "income", label: "Income" },
  { value: "expense", label: "Expense" },
];

export const CATEGORY_ICONS = [
  "wallet",
  "briefcase",
  "trending-up",
  "gift",
  "home",
  "utensils",
  "car",
  "shopping-bag",
  "heart-pulse",
  "gamepad-2",
  "plane",
  "graduation-cap",
  "zap",
  "smartphone",
  "coffee",
  "shirt",
  "film",
  "dumbbell",
  "baby",
  "paw-print",
  "more-horizontal",
] as const;

export const CATEGORY_COLORS = [
  "#10b981",
  "#3b82f6",
  "#8b5cf6",
  "#f59e0b",
  "#ef4444",
  "#ec4899",
  "#06b6d4",
  "#84cc16",
  "#f97316",
  "#6366f1",
  "#14b8a6",
  "#a855f7",
] as const;

export const DEFAULT_CATEGORIES: {
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
}[] = [
  { name: "Salary", icon: "briefcase", color: "#10b981", type: "income" },
  { name: "Freelance", icon: "trending-up", color: "#3b82f6", type: "income" },
  { name: "Investments", icon: "trending-up", color: "#8b5cf6", type: "income" },
  { name: "Gifts", icon: "gift", color: "#ec4899", type: "income" },
  { name: "Other Income", icon: "wallet", color: "#06b6d4", type: "income" },
  { name: "Housing", icon: "home", color: "#6366f1", type: "expense" },
  { name: "Food & Dining", icon: "utensils", color: "#f59e0b", type: "expense" },
  { name: "Transport", icon: "car", color: "#3b82f6", type: "expense" },
  { name: "Shopping", icon: "shopping-bag", color: "#ec4899", type: "expense" },
  { name: "Health", icon: "heart-pulse", color: "#ef4444", type: "expense" },
  { name: "Entertainment", icon: "film", color: "#8b5cf6", type: "expense" },
  { name: "Utilities", icon: "zap", color: "#f97316", type: "expense" },
  { name: "Education", icon: "graduation-cap", color: "#14b8a6", type: "expense" },
  { name: "Travel", icon: "plane", color: "#06b6d4", type: "expense" },
  { name: "Other Expense", icon: "more-horizontal", color: "#84cc16", type: "expense" },
];

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;
