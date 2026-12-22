import Link from "next/link";
import { ArrowRight, Megaphone } from "lucide-react";
import {
  MIGRATION_DETAIL,
  MIGRATION_PLATFORMS,
  MIGRATION_SHORT,
  NEW_APP_URL,
} from "@/lib/migration";
import { PROFILE_PATH } from "@/lib/site";

/**
 * 新しいアプリへ移行することのお知らせ。
 *
 * ・`site` … 公式サイト用の短い帯。今は公式サイトに全文のお知らせ（ShutdownNotice）を
 *   出しているので使っていない
 * ・`app`  … カレンダー画面の上に出すバナー。書き出しと新しいラボカレへの導線を添える
 *
 * どちらも常に見えている（site はヘッダーごと sticky、app は
 * スクロールしない列の先頭）。文章を足すほど画面を圧迫するので、
 * 「データを書き出せます」はボタンに言わせて本文からは外してある。
 *
 * 文面は lib/migration.ts に集約している。消すときはこの2箇所の呼び出しを
 * 外すだけでよい（コンポーネントは残しておける）。
 */
export function MigrationBanner({ variant }: { variant: "site" | "app" }) {
  if (variant === "site") {
    return (
      <div className="border-b border-amber-200 bg-amber-50 px-5 py-2.5">
        <p className="mx-auto flex max-w-6xl items-start gap-2 text-xs leading-relaxed text-amber-900 sm:text-sm">
          <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>
            <span className="font-semibold">{MIGRATION_SHORT}</span>{" "}
            {MIGRATION_DETAIL}
            {MIGRATION_PLATFORMS}{" "}
            <a
              href={NEW_APP_URL}
              className="font-semibold underline underline-offset-2 hover:text-amber-700"
            >
              新しいラボカレを開く
            </a>
          </span>
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm dark:border-amber-500/20 dark:bg-amber-500/10">
      <span className="flex min-w-0 items-start gap-1.5 text-amber-900 dark:text-amber-300">
        <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <span className="min-w-0">
          <span className="font-semibold">{MIGRATION_SHORT}</span>{" "}
          {MIGRATION_DETAIL}
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-2">
        <a
          href={NEW_APP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-700 dark:text-amber-300"
        >
          新しいラボカレ
        </a>
        <Link
          href={PROFILE_PATH}
          className="flex shrink-0 items-center gap-1 rounded-lg border border-amber-300 bg-white px-3 py-1 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 dark:border-amber-500/30 dark:bg-transparent dark:text-amber-300 dark:hover:bg-amber-500/10"
        >
          データを書き出す
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </span>
    </div>
  );
}
