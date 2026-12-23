"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { allowedEmails } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

function safeNext(next: string | null | undefined) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

export type LoginState = { error?: string; email?: string };

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const allowed = allowedEmails();
  // Personal use: with a single allowed email the form asks only for the password.
  const email = allowed.length === 1 ? allowed[0] : String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "invalidEmail", email };
  if (allowed.length && !allowed.includes(email)) return { error: "notAllowed", email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    const known = error.code === "invalid_credentials" ? "wrongPassword" : error.message;
    return { error: known, email: allowed.length === 1 ? undefined : email };
  }
  redirect(safeNext(String(form.get("next") ?? "")));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function setLocale(locale: "en" | "ko") {
  (await cookies()).set("locale", locale === "ko" ? "ko" : "en", { path: "/", maxAge: 60 * 60 * 24 * 365 });
  revalidatePath("/", "layout");
}
