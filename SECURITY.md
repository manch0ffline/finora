# Security

## Data isolation

- Every table has **Row Level Security** enabled.
- Policies enforce `auth.uid() = user_id` (or `id` for `profiles`).
- The browser only uses the **anon / publishable** key. RLS is the real access control.

## Secrets

| Key | Where | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Client + server | Public |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client + server | Public; limited by RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | **Never in this app** | Bypasses RLS — do not add |

## Auth

- Supabase Auth (email/password).
- Sessions via HTTP-only cookies (`@supabase/ssr`).
- Protected routes enforced in Next.js middleware with `getUser()` (not only `getSession()`).

## Input

- Zod schemas on Server Actions and client forms.
- React escapes text by default (XSS baseline).

## Headers

Next config sets `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and a restrictive `Permissions-Policy`.

## Reporting

If you find a vulnerability, please open a private security advisory or contact the maintainer — do not open a public issue with exploit details.
