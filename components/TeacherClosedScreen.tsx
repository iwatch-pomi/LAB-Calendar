import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ThemeRoot } from "./ThemeRoot";
import { NEW_APP_URL, SHUTDOWN_LABEL } from "@/lib/migration";
import { CONTACT_EMAIL } from "@/lib/site";

/**
 * 教授・指導者向けの管理画面を閉じたあとに出す案内（/teacher）。
 *
 * 404 にはしない。ブックマークから来た人に理由が伝わらないうえ、
 * 「壊れた」と受け取られるため。カレンダーへの導線も置いて、
 * ここで行き止まりにならないようにする。
 */
export function TeacherClosedScreen() {
  return (
    <ThemeRoot>
      <div className="grid min-h-screen place-items-center bg-[#f6f8fa] p-4 dark:bg-gray-950">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-900">
          <Link href="/" className="inline-block transition hover:opacity-80">
            <Logo />
          </Link>

          <h1 className="mt-3 text-xl font-bold text-gray-800 dark:text-gray-100">
            管理画面は終了しました
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
            教授・指導者向けの管理画面（共有された学生の予定の閲覧、研究室の管理）は
            提供を終了しました。新しいラボカレには、共有・研究室の機能はありません。
          </p>

          <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
            ラボカレ（旧版）自体も
            <strong className="font-bold">{SHUTDOWN_LABEL}</strong>
            で終了します。
          </p>

          <div className="mt-5 space-y-2">
            <a
              href={NEW_APP_URL}
              className="flex items-center justify-center rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
            >
              新しいラボカレを開く
            </a>
            <Link
              href="/app"
              className="flex items-center justify-center rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              カレンダーへ
            </Link>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
            ご自身の予定を登録されていた場合は、マイページの「データの書き出し」から
            保存できます。ご不明な点は {CONTACT_EMAIL} までご連絡ください。
          </p>

          <p className="mt-3 text-center text-xs text-gray-400 dark:text-gray-500">
            終了について詳しくは{" "}
            <Link
              href="/#notice"
              className="text-brand-600 hover:underline dark:text-brand-400"
            >
              こちら
            </Link>
          </p>
        </div>
      </div>
    </ThemeRoot>
  );
}
