import { z } from "zod";

export const categorySchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(50, "Name is too long")
    .trim(),
  icon: z.string().min(1, "Select an icon"),
  color: z
    .string()
    .regex(/^#([A-Fa-f0-9]{6})$/, "Invalid color format"),
  type: z.enum(["income", "expense"], {
    required_error: "Select a category type",
  }),
});

export type CategoryInput = z.infer<typeof categorySchema>;
