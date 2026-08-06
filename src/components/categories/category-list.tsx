"use client";

import { useState, useTransition } from "react";
import { MoreHorizontal, Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CategoryIcon } from "@/components/shared/category-icon";
import { EmptyState } from "@/components/shared/empty-state";
import { AnimatedCard } from "@/components/shared/animated-card";
import { CategoryForm } from "@/components/categories/category-form";
import { deleteCategory } from "@/lib/actions/categories";
import type { Category } from "@/types/database";
import { Spinner } from "@/components/shared/spinner";
import { useTranslations } from "@/hooks/use-translations";

interface CategoryListProps {
  categories: Category[];
}

export function CategoryList({ categories }: CategoryListProps) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { t } = useTranslations();

  const income = categories.filter((c) => c.type === "income");
  const expense = categories.filter((c) => c.type === "expense");

  const openCreate = () => {
    setEditing(null);
    setOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setOpen(true);
  };

  const handleDelete = () => {
    if (!deleteId) return;
    startTransition(async () => {
      const result = await deleteCategory(deleteId);
      if (!result.success) {
        toast.error(result.error ?? t("categories.deleteFailed"));
        return;
      }
      toast.success(t("categories.deleted"));
      setDeleteId(null);
    });
  };

  const renderGrid = (items: Category[]) => {
    if (items.length === 0) {
      return (
        <EmptyState
          icon={Tags}
          title={t("categories.emptyTitle")}
          description={t("categories.emptyDesc")}
          action={
            <Button className="h-10 rounded-xl" onClick={openCreate}>
              <Plus />
              {t("categories.add")}
            </Button>
          }
        />
      );
    }

    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((cat, index) => (
          <AnimatedCard key={cat.id} index={index}>
            <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm ring-1 ring-foreground/5 transition-shadow hover:shadow-md">
              <CategoryIcon icon={cat.icon} color={cat.color} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-medium">{cat.name}</p>
                  {cat.is_default ? (
                    <Badge variant="secondary" className="text-[10px]">
                      {t("categories.default")}
                    </Badge>
                  ) : null}
                </div>
                <p className="text-xs text-muted-foreground">
                  {t(`transactions.${cat.type}`)}
                </p>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="rounded-lg"
                      aria-label={t("common.actions")}
                    />
                  }
                >
                  <MoreHorizontal />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => openEdit(cat)}>
                    <Pencil />
                    {t("categories.edit")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => setDeleteId(cat.id)}
                  >
                    <Trash2 />
                    {t("categories.delete")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </AnimatedCard>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <Tabs defaultValue="expense" className="w-full">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList className="h-12 w-full rounded-full bg-muted/70 p-1.5 sm:w-auto dark:bg-muted/50">
            <TabsTrigger
              value="expense"
              className="h-full min-h-9 flex-1 rounded-full px-5 py-2 text-sm font-medium data-active:shadow-sm sm:flex-none sm:px-6"
            >
              {t("categories.expenses")} ({expense.length})
            </TabsTrigger>
            <TabsTrigger
              value="income"
              className="h-full min-h-9 flex-1 rounded-full px-5 py-2 text-sm font-medium data-active:shadow-sm sm:flex-none sm:px-6"
            >
              {t("categories.income")} ({income.length})
            </TabsTrigger>
          </TabsList>
          <Button
            size="lg"
            className="h-12 w-full rounded-full px-5 shadow-sm sm:w-auto"
            onClick={openCreate}
          >
            <Plus className="size-4" />
            {t("categories.add")}
          </Button>
        </div>
        <TabsContent value="expense" className="mt-4">
          {renderGrid(expense)}
        </TabsContent>
        <TabsContent value="income" className="mt-4">
          {renderGrid(income)}
        </TabsContent>
      </Tabs>

      <CategoryForm open={open} onOpenChange={setOpen} category={editing} />

      <AlertDialog
        open={Boolean(deleteId)}
        onOpenChange={(o) => {
          if (isPending) return;
          if (!o) setDeleteId(null);
        }}
      >
        <AlertDialogContent className="rounded-2xl sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("categories.deleteTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("categories.deleteDesc")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">
              {t("categories.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="rounded-xl"
              onClick={handleDelete}
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Spinner size="sm" />
                  {t("categories.deleting")}
                </>
              ) : (
                t("categories.delete")
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
