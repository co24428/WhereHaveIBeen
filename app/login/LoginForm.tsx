"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { login, type LoginState } from "@/app/actions/auth";

const input = "w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-base outline-none focus:ring-2 focus:ring-sky-300";
const label = "block text-sm font-medium text-slate-600";

export default function LoginForm({ next, askEmail }: { next: string; askEmail: boolean }) {
  const t = useTranslations("login");
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  const { error } = state;

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="next" value={next} />
      {askEmail && (
        <>
          <label className={label} htmlFor="email">
            {t("email")}
          </label>
          <input id="email" name="email" type="email" autoComplete="username" defaultValue={state.email} className={input} required />
        </>
      )}
      <label className={label} htmlFor="password">
        {t("password")}
      </label>
      <input id="password" name="password" type="password" autoComplete="current-password" className={input} required />
      {error && (
        <p role="alert" className="text-sm text-rose-600">
          {t.has(`errors.${error}`) ? t(`errors.${error}` as "errors.wrongPassword") : error}
        </p>
      )}
      <button className="w-full rounded-xl bg-slate-900 py-3 font-semibold text-white disabled:opacity-60" disabled={pending}>
        {pending ? t("checking") : t("submit")}
      </button>
    </form>
  );
}
