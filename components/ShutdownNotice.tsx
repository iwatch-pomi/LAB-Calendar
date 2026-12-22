import { Megaphone } from "lucide-react";
import {
  DATA_DELETION_LABEL,
  NEW_APP_URL,
  SHUTDOWN_LABEL,
} from "@/lib/migration";
import { CONTACT_EMAIL, OPERATOR_NAME } from "@/lib/site";

/**
 * 公式サイト（/）の一番上に出す、旧版終了のお知らせの全文。
 *
 * 検索や SNS から来た人が最初に読む場所なので、短い帯ではなく、やってほしいこと・
 * 注意・新しいラボカレの場所まで省かずに載せる。長いので sticky にはせず、
 * スクロールすれば本文が読めるようにする（ヘッダーの「終了のお知らせ」から
 * いつでも #notice に戻れる）。
 *
 * 日付と URL は lib/migration.ts、連絡先は lib/site.ts の値を使う。
 */
export function ShutdownNotice() {
  const link =
    "font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-700";
  return (
    <section
      id="notice"
      aria-labelledby="notice-title"
      className="scroll-mt-20 border-b border-amber-200 bg-amber-50 px-5 py-6 sm:py-8"
    >
      <div className="mx-auto max-w-3xl text-sm leading-relaxed text-amber-950">
        <h2
          id="notice-title"
          className="flex items-center gap-2 text-lg font-bold text-amber-900 sm:text-xl"
        >
          <Megaphone className="h-5 w-5 shrink-0 text-amber-600" />
          ラボカレ（旧版）終了のお知らせ
        </h2>

        <p className="mt-3">
          いつもラボカレをご利用いただき、ありがとうございます。
        </p>
        <p className="mt-2">
          ラボカレは作り直した新しいラボカレへ移行するため、現在の labcale.com
          のラボカレ（旧版）を
          <strong className="font-bold">{SHUTDOWN_LABEL}</strong>
          で終了いたします。
        </p>

        <h3 className="mt-5 font-bold text-amber-900">
          終了までにお願いしたいこと
        </h3>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5">
          <li>
            <a href="/login" className={link}>
              旧ラボカレにサインイン
            </a>
            し、「マイページ」の「データの書き出し」で
            <strong className="font-bold">すべて（.json）</strong>
            を保存してください。
          </li>
          <li>
            新しいラボカレ（
            <a href={NEW_APP_URL} className={link}>
              {NEW_APP_URL}
            </a>
            ）でアカウントを作り、「設定 →
            旧ラボカレから引き継ぐ」で保存したファイルを選んでください。
          </li>
        </ol>
        <p className="mt-2">
          予定・ToDo・テンプレート・継代培養の記録を、そのまま引き継げます。
        </p>
        <p className="mt-2 text-amber-900">
          旧ラボカレの新規登録は締め切りました。これから使われる方は、新しいラボカレをご利用ください。
        </p>

        <h3 className="mt-5 font-bold text-amber-900">ご注意</h3>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li>
            旧ラボカレのアカウントは引き継げません。新しいラボカレで、あらためてアカウントを作ってください（同じメールアドレスで作れます）。
          </li>
          <li>
            装置の予約、研究室・共有・コメントの機能は、新しいラボカレにはありません。
          </li>
          <li>
            終了後は旧ラボカレにサインインできず、書き出しもできなくなります。保存されているデータは
            {DATA_DELETION_LABEL}までに削除いたします。
          </li>
        </ul>

        <h3 className="mt-5 font-bold text-amber-900">
          新しいラボカレについて
        </h3>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li>
            Web 版：公開中（
            <a href={NEW_APP_URL} className={link}>
              {NEW_APP_URL}
            </a>
            。終了後は labcale.com でも開けるようにします）
          </li>
          <li>iPhone 版・Android 版：準備中</li>
        </ul>

        <p className="mt-5">
          ご不便をおかけしますが、どうぞよろしくお願いいたします。
        </p>
        <p className="mt-2 text-amber-900">
          お問い合わせ：
          <a href={`mailto:${CONTACT_EMAIL}`} className={link}>
            {CONTACT_EMAIL}
          </a>
          <span className="ml-3 inline-block whitespace-nowrap">
            {OPERATOR_NAME}
          </span>
        </p>

        <a
          href={NEW_APP_URL}
          className="mt-5 inline-flex items-center rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-700"
        >
          新しいラボカレを開く
        </a>
      </div>
    </section>
  );
}
