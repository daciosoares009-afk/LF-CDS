import "server-only";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { required } from "./env";
export const adminDb = () =>
  createClient(
    required("NEXT_PUBLIC_SUPABASE_URL"),
    required("SUPABASE_SERVICE_ROLE_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
export async function sessionDb() {
  const jar = await cookies();
  return createServerClient(
    required("NEXT_PUBLIC_SUPABASE_URL"),
    required("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    {
      cookies: {
        getAll: () => jar.getAll(),
        setAll: (values) => {
          try {
            values.forEach(({ name, value, options }) =>
              jar.set(name, value, {
                ...options,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
              }),
            );
          } catch {
            /* Server Components cannot mutate cookies. Route handlers refresh sessions. */
          }
        },
      },
    },
  );
}
export async function currentUser() {
  const db = await sessionDb();
  const {
    data: { user },
  } = await db.auth.getUser();
  return { db, user };
}
export async function requireUser() {
  const result = await currentUser();
  if (!result.user?.email_confirmed_at)
    throw new HttpError(401, "Entre com seu e-mail verificado para continuar.");
  return { ...result, user: result.user };
}
export async function requireAdmin() {
  const result = await requireUser();
  const { data: profile } = await result.db
    .from("profiles")
    .select("role")
    .eq("id", result.user.id)
    .single();
  const { data: aal } =
    await result.db.auth.mfa.getAuthenticatorAssuranceLevel();
  if (profile?.role !== "admin" || aal?.currentLevel !== "aal2")
    throw new HttpError(
      403,
      "Acesso restrito a administradores com autenticação de dois fatores.",
    );
  return result;
}
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
