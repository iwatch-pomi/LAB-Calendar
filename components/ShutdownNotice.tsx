import { ArrowRight, CircleCheck } from "lucide-react";
import {
  DATA_DELETION_LABEL,
  NEW_APP_URL,
  SHUTDOWN_LABEL,
} from "@/lib/migration";
import { CONTACT_EMAIL, OPERATOR_NAME } from "@/lib/site";

/**
 * 公式サイト（/）の一番上に出すお知らせ。
 *
 * 検索や SNS から来た人が最初に読む場所。「終了」を見出しにすると、ラボカレ
 * そのものが無くなるように見えてしまうので、「今も使える」ことと、新しい
 * ラボカレ・今までのラボカレの入り口を先に出す。
 *
 * 旧版の終了日と、データの引き継ぎが要ることは、今までの利用者が見落とすと
 * データを失うので、折りたたまずに必ず見える所に残す。細かい手順とご注意だけを
 * 折りたたむ（ヘッダーの「お知らせ」からいつでも #notice に戻れる）。
 *
 * 日付と URL は lib/migration.ts、連絡先は lib/site.ts の値を使う。
 */
export function ShutdownNotice() {
  const link =
    "font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-600";
  return (
    <section
      id="notice"
      aria-labelledby="notice-title"
      className="scroll-mt-20 border-b border-brand-100 bg-brand-50 px-5 py-6 sm:py-8"
    >
      <div className="mx-auto max-w-3xl text-sm leading-relaxed text-gray-700">
        <h2
          id="notice-title"
          className="flex items-start gap-2 text-xl font-bold text-gray-900 sm:text-2xl"
        >
          <CircleCheck className="mt-0.5 h-6 w-6 shrink-0 text-brand-500 sm:mt-1" />
          ラボカレは、今も使えます
        </h2>
        <p className="mt-2 text-base">
          作り直した<strong className="font-bold">新しいラボカレ</strong>
          を公開しています。基本の機能は無料で、今日から使えます。
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href={NEW_APP_URL}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            新しいラボカレを使う
            <ArrowRight className="h-4 w-4" />
          </a>
          <a
            href="/login"
            className="inline-flex items-center rounded-lg border border-brand-500 bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
          >
            今までのラボカレにサインイン
          </a>
        </div>

        <div className="mt-5 rounded-xl border border-brand-100 bg-white p-4">
          <h3 className="font-bold text-gray-900">
            今までのラボカレをお使いの方へ
          </h3>
          <p className="mt-1">
            今までのラボカレも、
            <strong className="font-bold">{SHUTDOWN_LABEL}まで</strong>
            これまでどおり使えます。その日で終了し、新しいラボカレに切り替わるので、それまでにデータの引き継ぎをお願いします。
          </p>

          <details className="group mt-2">
            <summary className="cursor-pointer font-semibold text-brand-700 hover:text-brand-600">
              引き継ぎ方とご注意
            </summary>

            <h4 className="mt-3 font-bold text-gray-900">引き継ぎ方</h4>
            <ol className="mt-1.5 list-decimal space-y-1.5 pl-5">
              <li>
                <a href="/login" className={link}>
                  今までのラボカレにサインイン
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

            <h4 className="mt-4 font-bold text-gray-900">ご注意</h4>
            <ul className="mt-1.5 list-disc space-y-1.5 pl-5">
              <li>
                今までのアカウントは引き継げません。新しいラボカレで、あらためてアカウントを作ってください（同じメールアドレスで作れます）。
              </li>
              <li>
                装置の予約、研究室・共有・コメントの機能は、新しいラボカレにはありません。
              </li>
              <li>
                終了後は今までのラボカレにサインインできず、書き出しもできなくなります。保存されているデータは
                {DATA_DELETION_LABEL}までに削除いたします。
              </li>
              <li>
                今までのラボカレの新規登録は締め切りました。はじめての方は、新しいラボカレをご利用ください。
              </li>
            </ul>

            <h4 className="mt-4 font-bold text-gray-900">
              新しいラボカレについて
            </h4>
            <ul className="mt-1.5 list-disc space-y-1.5 pl-5">
              <li>
                Web 版：公開中（{SHUTDOWN_LABEL}のあとは labcale.com
                でも開けるようにします）
              </li>
              <li>
                Android：Web 版を Chrome で開き、「ホーム画面に追加」すると、アプリのように使えます
              </li>
              <li>iPhone 版：準備中</li>
            </ul>
          </details>
        </div>

        <p className="mt-4 text-xs text-gray-500">
          お問い合わせ：
          <a href={`mailto:${CONTACT_EMAIL}`} className={link}>
            {CONTACT_EMAIL}
          </a>
          <span className="ml-3 inline-block whitespace-nowrap">
            {OPERATOR_NAME}
          </span>
        </p>
      </div>
    </section>
  );
}
