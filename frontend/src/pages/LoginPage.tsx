import { useState, type FormEvent } from "react";
import { Link, Navigate, useSearchParams } from "react-router";

import { ApiError, errorMessage } from "../api/errors";
import { useAuth } from "../auth/context";
import { buttonPrimary, cardFramed, errorBox, input, label, successBox } from "../components/ui";
import { Wordmark } from "../components/Wordmark";
import { safeNext } from "../lib/safeNext";

export function LoginPage() {
  const { user, login } = useAuth();
  const [params] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // 登入成功後 user 有值，這裡就會導向原本要去的頁面
  if (user) return <Navigate to={safeNext(params.get("next"))} replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLocked(false);
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(errorMessage(err));
      setLocked(err instanceof ApiError && err.status === 423);
      setSubmitting(false);
    }
  }

  const next = params.get("next");
  return (
    <AuthCard title="登入">
      <form onSubmit={onSubmit} className="space-y-4">
        {params.get("reset") === "1" && <p className={successBox}>密碼已重設，請用新密碼登入</p>}
        {error && (
          <p className={errorBox}>
            {error}
            {locked && (
              <>
                {" "}
                <Link to="/forgot-password" className="font-medium underline">
                  重設密碼
                </Link>
              </>
            )}
          </p>
        )}
        <div>
          <label htmlFor="email" className={label}>
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            className={input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="password" className={label}>
            密碼
          </label>
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            className={input}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <p className="mt-1 text-right text-sm">
            <Link to="/forgot-password" className="text-hit underline underline-offset-4">
              忘記密碼？
            </Link>
          </p>
        </div>
        <button type="submit" className={`${buttonPrimary} w-full`} disabled={submitting}>
          登入
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-muted">
        還沒有帳號？
        <Link
          to={next ? `/register?next=${encodeURIComponent(next)}` : "/register"}
          className="text-hit underline underline-offset-4"
        >
          註冊
        </Link>
      </p>
    </AuthCard>
  );
}

export function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-sm px-4 pt-16 pb-20">
      <div className="mb-8 text-center">
        <Link to="/" className="inline-block rounded-sm">
          <Wordmark />
        </Link>
      </div>
      <div className={`${cardFramed} px-8 py-9`}>
        <h1 className="font-display text-xl font-medium tracking-[0.12em]">{title}</h1>
        <div aria-hidden="true" className="mt-4 mb-7 h-px w-14 bg-gold" />
        {children}
      </div>
    </div>
  );
}
