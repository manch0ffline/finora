"use client";

import { useEffect, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { categorySchema, type CategoryInput } from "@/lib/validations/category";
import { createCategory, updateCategory } from "@/lib/actions/categories";
import type { Category } from "@/types/database";
import { CATEGORY_COLORS, CATEGORY_ICONS } from "@/lib/constants";
import { CategoryIcon } from "@/components/shared/category-icon";
import { FormTypeToggle } from "@/components/shared/form-type-toggle";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/hooks/use-translations";

interface CategoryFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: Category | null;
}

export function CategoryForm({ open, onOpenChange, category }: CategoryFormProps) {
  const [isPending, startTransition] = useTransition();
  const isEdit = Boolean(category);
  const { t } = useTranslations();

  const form = useForm<CategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      icon: "wallet",
      color: CATEGORY_COLORS[0],
      type: "expense",
    },
  });

  useEffect(() => {
    if (category) {
      form.reset({
        name: category.name,
        icon: category.icon,
        color: category.color,
        type: category.type,
      });
    } else if (open) {
      form.reset({
        name: "",
        icon: "wallet",
        color: CATEGORY_COLORS[0],
        type: "expense",
      });
    }
  }, [category, open, form]);

  const selectedIcon = form.watch("icon");
  const selectedColor = form.watch("color");
  const type = form.watch("type");
  const nameValue = form.watch("name");

  const onSubmit = (values: CategoryInput) => {
    startTransition(async () => {
      const result =
        isEdit && category
          ? await updateCategory(category.id, values)
          : await createCategory(values);

      if (!result.success) {
        toast.error(result.error ?? t("categories.error"));
        return;
      }

      toast.success(
        isEdit ? t("categories.updated") : t("categories.created")
      );
      onOpenChange(false);
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (isPending) return;
        onOpenChange(next);
      }}
    >
      <DialogContent
        className={cn(
          "flex max-h-[calc(100dvh-1.5rem)] flex-col gap-0 overflow-hidden p-0",
          "sm:max-w-[440px]"
        )}
      >
        {/* Sticky header */}
        <div className="shrink-0 border-b border-border/60 bg-gradient-to-br from-primary/8 via-transparent to-transparent px-5 pt-5 pb-4 sm:px-6 sm:pt-6 sm:pb-5">
          <DialogHeader className="gap-1 pr-8">
            <DialogTitle className="text-lg font-semibold tracking-tight">
              {isEdit ? t("categories.editTitle") : t("categories.newTitle")}
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed">
              {t("categories.formDesc")}
            </DialogDescription>
          </DialogHeader>
        </div>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex min-h-0 flex-1 flex-col"
        >
          {/* Scrollable body — only this area scrolls on short screens */}
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4 sm:space-y-5 sm:px-6 sm:py-5">
            <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-muted/30 p-3">
              <CategoryIcon
                icon={selectedIcon}
                color={selectedColor}
                size="md"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold sm:text-base">
                  {nameValue || t("categories.preview")}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t(`transactions.${type}`)}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="name"
                className="text-xs font-medium tracking-wide text-muted-foreground uppercase"
              >
                {t("categories.name")}
              </Label>
              <Input
                id="name"
                placeholder={t("categories.namePlaceholder")}
                className="h-10 rounded-xl px-3"
                {...form.register("name")}
              />
              {form.formState.errors.name ? (
                <p className="text-xs text-destructive">
                  {form.formState.errors.name.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {t("categories.type")}
              </Label>
              <FormTypeToggle
                value={type}
                onChange={(v) =>
                  form.setValue("type", v, { shouldValidate: true })
                }
                incomeLabel={t("transactions.income")}
                expenseLabel={t("transactions.expense")}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {t("categories.icon")}
              </Label>
              <div className="grid max-h-[9.5rem] grid-cols-7 gap-1 overflow-y-auto overscroll-contain rounded-2xl border border-border/70 bg-muted/20 p-2 sm:max-h-44 sm:gap-1.5 sm:p-2.5">
                {CATEGORY_ICONS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() =>
                      form.setValue("icon", icon, { shouldValidate: true })
                    }
                    className={cn(
                      "flex items-center justify-center rounded-xl p-1 transition-all hover:bg-background sm:p-1.5",
                      selectedIcon === icon &&
                        "bg-background shadow-sm ring-2 ring-primary"
                    )}
                    aria-label={icon}
                  >
                    <CategoryIcon icon={icon} color={selectedColor} size="sm" />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {t("categories.color")}
              </Label>
              <div className="flex flex-wrap gap-2 rounded-2xl border border-border/70 bg-muted/20 p-2.5 sm:gap-2.5 sm:p-3">
                {CATEGORY_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() =>
                      form.setValue("color", color, { shouldValidate: true })
                    }
                    className={cn(
                      "size-7 rounded-full transition-transform hover:scale-110 sm:size-8",
                      selectedColor === color &&
                        "scale-110 ring-2 ring-offset-2 ring-offset-background ring-foreground"
                    )}
                    style={{ backgroundColor: color }}
                    aria-label={color}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Sticky footer — always visible */}
          <DialogFooter className="m-0 shrink-0 flex-row gap-2 rounded-none border-t border-border/60 bg-muted/40 px-5 py-3.5 sm:justify-between sm:px-6 sm:py-4">
            <Button
              type="button"
              variant="ghost"
              className="h-11 flex-1 rounded-xl sm:flex-none"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              {t("categories.cancel")}
            </Button>
            <Button
              type="submit"
              className="h-11 min-w-[120px] flex-1 rounded-xl sm:flex-none"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="animate-spin" />
                  {t("categories.saving")}
                </>
              ) : isEdit ? (
                t("categories.save")
              ) : (
                t("categories.create")
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
