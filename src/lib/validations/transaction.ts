import { z } from "zod";

export const transactionSchema = z.object({
  type: z.enum(["income", "expense"], {
    required_error: "Select a transaction type",
  }),
  amount: z.coerce
    .number({ invalid_type_error: "Amount is required" })
    .positive("Amount must be greater than 0")
    .max(999_999_999.99, "Amount is too large"),
  category_id: z.string().uuid("Select a category"),
  description: z
    .string()
    .max(500, "Description is too long")
    .optional()
    .or(z.literal("")),
  date: z.string().min(1, "Date is required"),
  payment_method: z.enum(["cash", "card", "bank_transfer", "other"], {
    required_error: "Select a payment method",
  }),
});

export const transactionFilterSchema = z.object({
  type: z.enum(["income", "expense", "all"]).optional().default("all"),
  category_id: z.string().uuid().optional().or(z.literal("all")),
  search: z.string().max(200).optional().default(""),
  from: z.string().optional(),
  to: z.string().optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export type TransactionInput = z.infer<typeof transactionSchema>;
export type TransactionFilterInput = z.infer<typeof transactionFilterSchema>;
