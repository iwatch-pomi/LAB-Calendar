"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { DATA_POLICY_PATH, PRIVACY_PATH, TERMS_PATH } from "@/lib/site";
import {
  ANY_OAUTH_ENABLED,
  AUTH_CLOSED_BODY,
  AUTH_CLOSED_TITLE,
  AUTH_ENABLED,
  OAUTH_ENABLED,
  SIGNUP_ENABLED,
  TEACHER_ENABLED,
} from "@/lib/authGate";
import {
  resolveNext,
  afterLoginFrom,
  destForRole,
  authCallbackUrl,
  serializeNextCookie,
  DEFAULT_AFTER_LOGIN,
  RESET_PASSWORD_PATH,
  NEXT_COOKIE_MAX_AGE_EMAIL,
} from "@/lib/authRedirect";

type Mode = "signin" | "signup" | "reset";

/** Supabase の英語エラーを分かりやすい日本語に */
function jpError(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("invalid login credentials"))
    return "メールアドレスまたはパスワードが違います。";
  if (m.includes("email not confirmed"))
    return "メールの確認が未完了です。届いた確認メールのリンクを開いてください。";
  if (m.includes("user already registered") || m.includes("already registered"))
    return "このメールアドレスは既に登録されています。ログインしてください。";
  if (m.includes("password should be at least"))
    return "パスワードは6文字以上にしてください。";
  if (m.includes("provider is not enabled"))
    return "このログイン方法は未設定です（Supabaseでプロバイダを有効化してください）。";
  if (m.includes("redirect") && m.includes("not allowed"))
    return "リダイレクトURLが未許可です（SupabaseのURL設定を確認してください）。";
  return msg;
}


/**
 * ログイン直後の着地先を決める。
 *
 * カレンダーのログインフォームからだと行き先は常に `/app` になるため、
 * ここで役割を見ないと教授が学生カレンダーに着地してしまう
 * （その後サーバー側のリダイレクトで管理画面へ送られるが、余計な往復になる）。
 * 役割の読み取りに失敗しても指定どおりの行き先には進めるようにしておく。
 */
async function landingFor(
  supabase: ReturnType<typeof createClient>,
  dest: string,
): Promise<string> {
  try {
    const { data } = await supabase
      .from("user_settings")
      .select("role")
      .maybeSingle();
    return destForRole(dest, TEACHER_ENABLED && data?.role === "teacher");
  } catch {
    return dest;
  }
}

/**
 * 受付を止めている間に出す案内。
 *
 * 導線はすべて隠してあるので普通は表示されないが、
 * 閉じ忘れた入口があってもここで必ず止まるようにしておく。
 */
export function AuthClosedNotice() {
  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-center dark:border-gray-700 dark:bg-gray-800/60">
      <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
        {AUTH_CLOSED_TITLE}
      </p>
      <p className="mt-1.5 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
        {AUTH_CLOSED_BODY}
      </p>
    </div>
  );
}

/**
 * ログイン・新規登録のフォーム。
 *
 * 受付を止めている間はフォームそのものを組み立てず、案内だけを出す。
 * 中身を別の関数に分けているのは、フックを条件付きで呼ばないため。
 */
export function AuthForm() {
  if (!AUTH_ENABLED) return <AuthClosedNotice />;
  return <AuthFormInner />;
}

function AuthFormInner() {
  const supabase = createClient();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState<string | null>(null);
  const [message, setMessage] = useState<{
    type: "error" | "info";
    text: string;
  } | null>(null);

  // 認証コールバック失敗時の ?error=auth を表示
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("error")) {
      setMessage({
        type: "error",
        text: "ログインに失敗しました。もう一度お試しください。",
      });
    }
  }, []);

  // ブラウザの「戻る」でbfcacheから復元されたとき、ローディング状態を解除
  // （OAuthへ遷移→戻る、でボタンが押せなくなるのを防ぐ）
  useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) setLoading(null);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  // `/` は公式サイトになったので、認証から戻る先を URL で運ぶ必要がある。
  // 優先順位: URLの next（保護ページから弾かれた人）→ 今いる場所（教授の入口か）→ /app
  const dest =
    typeof window !== "undefined"
      ? resolveNext(
          new URLSearchParams(window.location.search).get("next"),
          afterLoginFrom(window.location.pathname),
        )
      : undefined;

  // 戻り先にはクエリを付けない。Supabase の Redirect URLs 許可リストと
  // 完全一致させるため（一致しないと黙って Site URL＝公式サイトへ戻され、
  // ログインが未完了のまま行き止まりになる）。行き先は cookie で運ぶ。
  const redirectTo =
    typeof window !== "undefined"
      ? authCallbackUrl(window.location.origin)
      : undefined;

  /** 戻ってきたときの行き先を cookie へ預ける */
  function rememberPath(path: string, maxAge?: number) {
    if (typeof document === "undefined") return;
    document.cookie = serializeNextCookie(
      path,
      window.location.protocol === "https:",
      maxAge,
    );
  }

  /** 認証へ出る直前に、戻ってきたときの行き先を cookie へ預ける */
  function rememberDest() {
    // 既定（/app）はコールバック側の既定と同じなので預ける必要がない
    if (!dest || dest === DEFAULT_AFTER_LOGIN) return;
    rememberPath(dest);
  }

  /**
   * パスワード再設定メールを送る。
   *
   * 戻り先は OAuth と同じ `/auth/callback`（クエリ無し）にしている。
   * Supabase の Redirect URLs に新しいURLを足さなくても動かすため。
   * 「再設定ページへ行く」という行き先は cookie で運ぶ。メールを開くまでに
   * 間が空くので、有効期間は長めのものを使う。
   */
  async function sendReset(e: React.FormEvent) {
    e.preventDefault();
    setLoading("reset");
    setMessage(null);
    rememberPath(RESET_PASSWORD_PATH, NEXT_COOKIE_MAX_AGE_EMAIL);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo,
    });
    if (error) {
      setMessage({ type: "error", text: jpError(error.message) });
    } else {
      // 登録の有無は答えない（アカウントの存在を外から確かめられてしまうため）
      setMessage({
        type: "info",
        text:
          "パスワード再設定用のメールを送信しました（登録がある場合）。" +
          "メール内のリンクは、このブラウザで開いてください。" +
          "別のブラウザで開くとリンクが無効になります。",
      });
    }
    setLoading(null);
  }

  async function oauth(provider: "google" | "apple") {
    setLoading(provider);
    setMessage(null);
    rememberDest();
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo },
    });
    if (error) {
      setMessage({ type: "error", text: error.message });
      setLoading(null);
    }
  }

  async function emailAuth(e: React.FormEvent) {
    e.preventDefault();
    setLoading("email");
    setMessage(null);
    if (mode === "signup") {
      // 画面からは切り替えを消してあるが、ここでも止める。
      // 止め忘れると、締め切ったはずのアカウントが作られてしまう。
      if (!SIGNUP_ENABLED) {
        setMessage({
          type: "error",
          text: "新しいアカウントの登録は締め切りました。",
        });
        setLoading(null);
        return;
      }
      // 確認メールのリンクも同じ戻り先を通るので、こちらでも預けておく
      rememberDest();
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: redirectTo },
      });
      if (error) {
        setMessage({ type: "error", text: jpError(error.message) });
      } else if (data.session) {
        // メール確認オフ → その場でログイン完了
        window.location.href = await landingFor(supabase, dest ?? "/app");
        return;
      } else if (data.user && data.user.identities?.length === 0) {
        // 既に登録済みのメール
        setMessage({
          type: "error",
          text: "このメールアドレスは既に登録されています。ログインしてください。",
        });
      } else {
        setMessage({
          type: "info",
          text: "確認メールを送信しました。メール内のリンクから登録を完了してください。",
        });
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setMessage({ type: "error", text: jpError(error.message) });
      } else {
        window.location.href = await landingFor(supabase, dest ?? "/app");
        return;
      }
    }
    setLoading(null);
  }

  return (
    <div className="space-y-5">
      {/* OAuth。lib/authGate.ts の OAUTH_ENABLED で出し分ける */}
      {ANY_OAUTH_ENABLED && (
        <>
          <div className="space-y-2.5">
            {OAUTH_ENABLED.google && (
              <button
                onClick={() => oauth("google")}
                disabled={loading !== null}
                className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-60 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
              >
                <GoogleIcon />
                Google で続ける
              </button>
            )}
            {OAUTH_ENABLED.apple && (
              <button
                onClick={() => oauth("apple")}
                disabled={loading !== null}
                className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-black px-4 py-2.5 text-sm font-medium text-white transition hover:bg-gray-800 disabled:opacity-60 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white"
              >
                <AppleIcon />
                Apple で続ける
              </button>
            )}
          </div>

          {/* 区切り線は、上にボタンがあるときだけ意味を持つ */}
          <div className="flex items-center gap-3 text-xs text-gray-400 dark:text-gray-500">
            <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
            または メールアドレス
            <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
          </div>
        </>
      )}

      {/* Email / Password（再設定モードではメールアドレスだけ） */}
      <form
        onSubmit={mode === "reset" ? sendReset : emailAuth}
        className="space-y-3"
      >
        {mode === "reset" && (
          <p className="text-xs leading-relaxed text-gray-500 dark:text-gray-400">
            ご登録のメールアドレスに、パスワードを再設定するためのリンクをお送りします。
          </p>
        )}
        <input
          type="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:focus:ring-brand-900/40"
        />
        {mode !== "reset" && (
          <input
            type="password"
            required
            minLength={6}
            placeholder="パスワード（6文字以上）"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:focus:ring-brand-900/40"
          />
        )}
        <button
          type="submit"
          disabled={loading !== null}
          className="w-full rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60"
        >
          {loading !== null
            ? "処理中…"
            : mode === "signin"
              ? "ログイン"
              : mode === "signup"
                ? "新規登録"
                : "再設定用のメールを送る"}
        </button>
        {mode === "signin" && (
          <button
            type="button"
            onClick={() => {
              setMode("reset");
              setMessage(null);
            }}
            className="w-full text-center text-xs text-gray-500 transition hover:text-brand-600 dark:text-gray-400 dark:hover:text-brand-400"
          >
            パスワードをお忘れですか？
          </button>
        )}
      </form>

      {/* 同意の意思表示。ここに置かないと規約が実際には効力を持ちにくい。
          OAuth のボタンもフォームも、押した時点で登録になりうるので常に出す。 */}
      <p className="text-center text-[11px] leading-relaxed text-gray-500 dark:text-gray-400">
        続行すると
        <Link
          href={TERMS_PATH}
          className="mx-0.5 text-brand-600 hover:underline dark:text-brand-400"
        >
          利用規約
        </Link>
        と
        <Link
          href={PRIVACY_PATH}
          className="mx-0.5 text-brand-600 hover:underline dark:text-brand-400"
        >
          プライバシーポリシー
        </Link>
        に同意したものとみなします。
        <br />
        研究データそのものの保管には向きません。入力してよい情報の目安は
        <Link
          href={DATA_POLICY_PATH}
          className="mx-0.5 text-brand-600 hover:underline dark:text-brand-400"
        >
          データの取り扱い
        </Link>
        をご覧ください。
      </p>

      {message && (
        <p
          className={`rounded-lg px-3 py-2 text-xs ${
            message.type === "error"
              ? "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400"
              : "bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-300"
          }`}
        >
          {message.text}
        </p>
      )}

      <p className="text-center text-sm text-gray-500 dark:text-gray-400">
        {mode === "reset" ? (
          <button
            onClick={() => {
              setMode("signin");
              setMessage(null);
            }}
            className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            ログインに戻る
          </button>
        ) : (
          <>
            {/* 新規登録を締め切っている間は切り替えを出さない（lib/authGate.ts）。
                旧ラボカレは終了するので、これから登録する人は増やさない。 */}
            {SIGNUP_ENABLED ? (
              <>
                {mode === "signin"
                  ? "アカウントがありませんか？"
                  : "既に登録済みですか？"}{" "}
                <button
                  onClick={() => {
                    setMode(mode === "signin" ? "signup" : "signin");
                    setMessage(null);
                  }}
                  className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
                >
                  {mode === "signin" ? "新規登録" : "ログイン"}
                </button>
              </>
            ) : (
              <span className="text-gray-400 dark:text-gray-500">
                新しいアカウントの登録は締め切りました。
              </span>
            )}
          </>
        )}
      </p>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.15-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.85 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.67-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06L5.85 9.9C6.71 7.3 9.14 5.38 12 5.38Z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.05 12.9c-.03-2.5 2.04-3.7 2.13-3.76-1.16-1.7-2.97-1.93-3.61-1.96-1.54-.16-3 .9-3.78.9-.77 0-1.97-.88-3.24-.85-1.67.02-3.21.97-4.07 2.46-1.73 3-.44 7.45 1.24 9.89.82 1.19 1.8 2.53 3.08 2.48 1.24-.05 1.7-.8 3.2-.8 1.49 0 1.91.8 3.21.77 1.33-.02 2.17-1.21 2.98-2.41.94-1.38 1.33-2.72 1.35-2.79-.03-.01-2.59-.99-2.62-3.94ZM14.6 5.3c.68-.83 1.14-1.98 1.02-3.13-.98.04-2.17.65-2.87 1.48-.63.73-1.18 1.9-1.03 3.02 1.09.08 2.2-.55 2.88-1.37Z" />
    </svg>
  );
}
