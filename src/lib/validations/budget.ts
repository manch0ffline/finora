import { z } from "zod";

export const budgetSchema = z.object({
  category_id: z.string().uuid("Select a category"),
  amount: z.coerce
    .number({ invalid_type_error: "Amount is required" })
    .positive("Amount must be greater than 0")
    .max(999_999_999.99, "Amount is too large"),
  month: z.coerce.number().int().min(1).max(12),
  year: z.coerce.number().int().min(2000).max(2100),
});

export type BudgetInput = z.infer<typeof budgetSchema>;
