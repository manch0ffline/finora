import Link from "next/link";
import { Mail, ArrowLeft, Inbox } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { createPageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata = createPageMetadata({
  title: "Confirm your email",
  description: "Confirm your email address to activate your Finora account.",
  path: "/check-email",
  noIndex: true,
});

interface PageProps {
  searchParams: Promise<{ email?: string }>;
}

export default async function CheckEmailPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const email = params.email?.trim();

  return (
    <section className="space-y-6 text-center lg:text-left" aria-labelledby="check-email-heading">
      <header className="space-y-2">
        <h1
          id="check-email-heading"
          className="text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          Confirm your email
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          One more step before you can start using Finora.
        </p>
      </header>

      <div className="rounded-3xl border border-border/60 bg-card/80 p-6 shadow-xl shadow-primary/5 ring-1 ring-foreground/5 backdrop-blur-xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-5" aria-hidden>
            <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner">
              <Mail className="size-7" />
            </div>
            <span className="absolute -right-1 -bottom-1 flex size-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow-md">
              <Inbox className="size-3.5" />
            </span>
          </div>

          <h2 className="text-lg font-semibold tracking-tight">
            Check your inbox
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            We sent a confirmation link
            {email ? (
              <>
                {" "}
                to{" "}
                <strong className="font-medium text-foreground break-all">
                  {email}
                </strong>
              </>
            ) : (
              " to your email"
            )}
            . Open the message and click the link to activate your account.
          </p>

          <ol className="mt-6 w-full list-none space-y-2 rounded-2xl border bg-muted/40 p-4 text-left text-xs text-muted-foreground">
            <li className="flex gap-2">
              <span className="mt-0.5 font-medium text-foreground">1.</span>
              Open the email from Finora / Supabase
            </li>
            <li className="flex gap-2">
              <span className="mt-0.5 font-medium text-foreground">2.</span>
              Click the confirmation link
            </li>
            <li className="flex gap-2">
              <span className="mt-0.5 font-medium text-foreground">3.</span>
              Come back and sign in to your dashboard
            </li>
          </ol>

          <p className="mt-4 text-xs text-muted-foreground">
            Didn&apos;t get it? Check spam or wait a minute and try registering
            again.
          </p>

          <div className="mt-6 flex w-full flex-col gap-3">
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: "default" }),
                "inline-flex h-14 min-h-14 w-full items-center justify-center gap-2 rounded-2xl px-6 text-base font-semibold"
              )}
            >
              Go to sign in
            </Link>
            <Link
              href="/register"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "inline-flex h-14 min-h-14 w-full items-center justify-center gap-2 rounded-2xl px-6 text-base font-medium"
              )}
            >
              <ArrowLeft className="size-5 shrink-0" aria-hidden />
              Back
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
