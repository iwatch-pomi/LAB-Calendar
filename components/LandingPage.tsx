/* eslint-disable @next/next/no-img-element -- 画像は書き出し済みの webp。変換サーバーを通さず、そのまま配る */
import Link from "next/link";
import {
  FAQ,
  SITE_NAME,
  TERMS_PATH,
  PRIVACY_PATH,
  DATA_POLICY_PATH,
  CONTACT_EMAIL,
} from "@/lib/site";
import {
  NEW_APP_PRIVACY_URL,
  NEW_APP_TERMS_URL,
  NEW_APP_URL,
} from "@/lib/migration";
import { ShutdownNotice } from "./ShutdownNotice";
import { ArrowRight, Check } from "lucide-react";

/* ------------------------------------------------------------------ *
 * 画面の画像（public/lp/）
 *
 * 新しいラボカレの実際の画面。見本の予定が入った状態で撮ったもので、
 * 利用者のデータは映っていない。撮り直すときは neo-calendar の
 * tool/preview_main.dart（デモ用の起動ファイル）を使う。
 * ------------------------------------------------------------------ */

type Shot = { src: string; alt: string; width: number; height: number };

function ShotImage({ shot, className = "" }: { shot: Shot; className?: string }) {
  return (
    <img
      src={shot.src}
      alt={shot.alt}
      width={shot.width}
      height={shot.height}
      loading="lazy"
      decoding="async"
      className={`h-auto w-full ${className}`}
    />
  );
}

/** 主な機能（登録するとすぐ使える、無料のもの） */
const MAIN_FEATURES: { title: string; body: string; shots: Shot[] }[] = [
  {
    title: "延びたら「+15分」を押すだけ",
    body: "ゼミや植え継ぎは「ずらせない予定」、論文読みや解析は「ずらせる予定」。作業が延びたら、ずらせる予定だけがまとめて後ろへ動き、空いている時間に回り込みます。",
    shots: [
      {
        src: "/lp/shift-before.webp",
        alt: "「+15分」を押す前の1日の予定",
        width: 640,
        height: 725,
      },
      {
        src: "/lp/shift-after.webp",
        alt: "「+15分」を押したあと。ずらせる予定だけが後ろへ動いている",
        width: 640,
        height: 725,
      },
    ],
  },
  {
    title: "ToDo を空き時間に置く",
    body: "やることを書き出しておけば、「空きに入れる」で今日の空いている時間に入ります。期限や優先も付けられます。",
    shots: [
      {
        src: "/lp/tasks.webp",
        alt: "ToDo の一覧。それぞれに「今日へ」のボタンがある",
        width: 640,
        height: 961,
      },
    ],
  },
  {
    title: "実験の段取りをまとめて登録",
    body: "「PCR → 電気泳動」のような決まった流れを保存しておき、開始時刻を選ぶだけで、いくつもの予定を一度に入れられます。",
    shots: [
      {
        src: "/lp/pack.webp",
        alt: "「実験の日（PCR → 電気泳動）」の6件の予定をまとめて登録する画面",
        width: 640,
        height: 687,
      },
    ],
  },
];

/** 必要な人だけがオンにする機能 */
const ADDONS: { title: string; body: string; paid?: string; shot: Shot }[] = [
  {
    title: "微生物実験の培養管理",
    body: "継代の系統をツリーで記録。次の継代の日が、カレンダーに自動で入ります。",
    shot: {
      src: "/lp/culture.webp",
      alt: "元株から枝分かれした継代の系統図",
      width: 640,
      height: 920,
    },
  },
  {
    title: "ルーティン（時間割）",
    body: "授業や毎週のゼミを、曜日と時間で登録。色分けして時間割のように見られます。",
    shot: {
      src: "/lp/routine.webp",
      alt: "授業とゼミが色分けされた1週間の時間割",
      width: 640,
      height: 920,
    },
  },
  {
    title: "着せかえ",
    body: "カレンダーの色やデザインを、好みに合わせて変えられます。",
    shot: {
      src: "/lp/theme.webp",
      alt: "「さくら」の色を選んだ着せかえの画面",
      width: 640,
      height: 808,
    },
  },
  {
    title: "AIアシスタント",
    body: "「論文を読む60分」と送るだけで、AI が空いている時間に予定を入れます。送った内容が AI の学習に使われることはありません。",
    paid: "ライト",
    shot: {
      src: "/lp/ai.webp",
      alt: "AI に頼んで、予定が入ったチャットの画面",
      width: 640,
      height: 489,
    },
  },
  {
    title: "Googleカレンダー連携",
    body: "Googleカレンダーの予定を、ラボカレの中で一緒に見られます。ラボカレからの編集もできます。",
    paid: "ミニ・ライト",
    shot: {
      src: "/lp/google.webp",
      alt: "取り込む Googleカレンダーを選ぶ画面",
      width: 640,
      height: 619,
    },
  },
];

const PLANS: { name: string; price: string; items: string[] }[] = [
  {
    name: "無料",
    price: "¥0",
    items: [
      "予定・ToDo・自動調整",
      "段取りの一括登録・ルーティン",
      "培養管理・着せかえ",
    ],
  },
  {
    name: "ミニ",
    price: "¥150 / 月",
    items: ["無料の機能すべて", "Googleカレンダー連携"],
  },
  {
    name: "ライト",
    price: "¥480 / 月",
    items: ["ミニの機能すべて", "AIアシスタント"],
  },
];

const cta =
  "group inline-flex items-center gap-1.5 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600";

/** 新しいラボカレのロゴ（アプリのアイコンと同じ絵柄） */
function NewLogo() {
  return (
    <span className="flex items-center gap-2">
      <img src="/lp/logo.png" alt="" width={32} height={32} />
      <span className="text-lg font-bold text-gray-900">{SITE_NAME}</span>
    </span>
  );
}

/**
 * 公式サイト（`/`）。**新しいラボカレの紹介**（2026-12-30 から）。
 *
 * 機能・画面・料金・よくある質問は、すべて新しいラボカレ（NEW_APP_URL）のもの。
 * 旧ラボカレ（/app）への入り口は、一番上のお知らせ（ShutdownNotice）にだけ置く。
 * 新しいラボカレは登録が必要なので「登録なしで試す」とは書かない。
 *
 * 検索から来た人が最初に見るページなので、認証を一切見ない静的な
 * サーバーコンポーネントにして表示を速く保つ。ダークモードには追従させない。
 *
 * 旧ラボカレの終了後は、このページごと Firebase に移す
 * （neo-calendar の docs/legacy-migration.md）。
 */
export function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* 今も使えることと、新しいラボカレへの引き継ぎのお知らせ。検索や SNS から
          来た人が最初に読む位置。固定せず、ヘッダーの「お知らせ」からいつでも戻れる */}
      <ShutdownNotice />

      <div className="sticky top-0 z-40">
        <header className="border-b border-gray-200/80 bg-white/85 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-3">
            <Link href="/" className="rounded-lg">
              <NewLogo />
            </Link>

            <nav className="hidden flex-1 items-center gap-1 md:flex">
              <a
                href="#notice"
                className="rounded-lg px-3 py-1.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
              >
                お知らせ
              </a>
              {[
                { href: "#features", label: "機能" },
                { href: "#price", label: "料金" },
                { href: "#faq", label: "よくある質問" },
              ].map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className="rounded-lg px-3 py-1.5 text-sm text-gray-600 transition hover:bg-gray-100 hover:text-gray-900"
                >
                  {l.label}
                </a>
              ))}
            </nav>

            <a
              href={NEW_APP_URL}
              className="ml-auto shrink-0 whitespace-nowrap rounded-lg bg-brand-500 px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-brand-600 md:ml-0"
            >
              無料ではじめる
            </a>
          </div>
        </header>
      </div>

      <main>
        {/* ヒーロー */}
        <section className="overflow-hidden px-5 pb-16 pt-14 sm:pb-20 sm:pt-20">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="text-[28px] font-bold leading-[1.45] tracking-tight text-gray-900 sm:text-[44px] sm:leading-[1.35]">
                実験が押しても、
                <br />
                <span className="text-brand-500">すぐ立て直せる。</span>
              </h1>
              <p className="mt-5 text-base leading-relaxed text-gray-600 [text-wrap:pretty] sm:text-lg">
                {SITE_NAME}
                は、研究室で過ごす学生・研究者のためのスケジュールアプリです。実験・ゼミ・授業の予定を15分単位で組み立てて、崩れてもボタン一つで組み直せます。
              </p>
              <div className="mt-7">
                <a href={NEW_APP_URL} className={cta}>
                  無料ではじめる
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                </a>
                <p className="mt-3 text-xs leading-relaxed text-gray-500 [text-wrap:balance]">
                  はじめにアカウントの登録が必要です（メールアドレス・Google・Apple）。
                  <br className="hidden sm:inline" />
                  パソコンでもスマホでも、ブラウザで使えます。
                </p>
              </div>
            </div>

            {/* パソコンとスマホの画面。スマホの幅ではスマホの画面だけを見せる */}
            <div className="relative mx-auto mt-12 max-w-4xl sm:pb-10 sm:pr-16">
              <img
                src="/lp/pc.webp"
                alt="パソコンで開いたラボカレ。1日の予定が時間順に並んでいる"
                width={1770}
                height={1140}
                className="hidden h-auto w-full rounded-xl border border-gray-200 shadow-lg sm:block"
              />
              <img
                src="/lp/phone.webp"
                alt="スマホで開いたラボカレ。1日の予定と、遅れたときに押す「+15分」のボタン"
                width={640}
                height={1335}
                className="mx-auto h-auto w-64 rounded-[28px] border-[6px] border-gray-900 shadow-xl sm:absolute sm:bottom-0 sm:right-0 sm:w-52"
              />
            </div>
          </div>
        </section>

        {/* 課題 */}
        <section className="border-y border-gray-200 bg-[#f8f9fb] px-5 py-14">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-2xl font-bold tracking-tight text-gray-900">
              研究室の1日は、予定どおりに終わらない
            </h2>
            <div className="mt-7 grid gap-4 sm:grid-cols-3">
              {[
                "実験が延びるたびに、あとの予定を1件ずつ動かしている",
                "培養の作業やゼミは動かせないので、組み直すのが大変",
                "論文読みやデータ整理が、いつまでも後回しになる",
              ].map((t) => (
                <p
                  key={t}
                  className="border-l-2 border-gray-300 pl-4 text-sm leading-relaxed text-gray-600"
                >
                  {t}
                </p>
              ))}
            </div>
          </div>
        </section>

        {/* 主な機能 */}
        <section id="features" className="scroll-mt-20 px-5 py-16">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-2xl font-bold tracking-tight text-gray-900">
              主な機能
            </h2>
            <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {MAIN_FEATURES.map((f) => (
                <article
                  key={f.title}
                  className={`flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white ${
                    f.shots.length > 1 ? "md:col-span-2" : ""
                  }`}
                >
                  <div className="p-5">
                    <h3 className="text-base font-bold text-gray-900">
                      {f.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-gray-600">
                      {f.body}
                    </p>
                  </div>
                  <div className="mt-auto flex gap-3 bg-brand-50 px-5 pt-5">
                    {f.shots.map((s, i) => (
                      <figure key={s.src} className="min-w-0 flex-1">
                        {f.shots.length > 1 && (
                          <figcaption className="mb-1.5 text-center text-xs font-semibold text-brand-700">
                            {i === 0 ? "押す前" : "押したあと"}
                          </figcaption>
                        )}
                        {/* 自動調整の2枚は、下端のボタンと結果まで見えるように切り取らない */}
                        <div
                          className={`overflow-hidden rounded-t-xl border border-b-0 border-gray-200 bg-white ${
                            f.shots.length > 1 ? "" : "h-72"
                          }`}
                        >
                          <ShotImage shot={s} />
                        </div>
                      </figure>
                    ))}
                  </div>
                </article>
              ))}
            </div>

            <h2 className="mt-14 text-2xl font-bold tracking-tight text-gray-900">
              使う機能だけを足せるアドオン
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              分野や使い方に合わせて、必要なものだけをオンにできます。
            </p>
            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {ADDONS.map((a) => (
                <article
                  key={a.title}
                  className="flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white"
                >
                  <div className="p-4">
                    <h3 className="text-sm font-bold text-gray-900">
                      {a.title}
                    </h3>
                    {a.paid && (
                      <span className="mt-1.5 inline-block rounded bg-brand-50 px-1.5 py-0.5 text-[11px] font-semibold text-brand-700">
                        有料プラン（{a.paid}）
                      </span>
                    )}
                    <p className="mt-2 text-sm leading-relaxed text-gray-600">
                      {a.body}
                    </p>
                  </div>
                  <div className="mt-auto h-56 overflow-hidden border-t border-gray-100 bg-white">
                    <ShotImage shot={a.shot} />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 料金 */}
        <section
          id="price"
          className="scroll-mt-20 border-t border-gray-200 px-5 py-16"
        >
          <div className="mx-auto max-w-6xl">
            <h2 className="text-2xl font-bold tracking-tight text-gray-900">
              料金
            </h2>
            <div className="mt-7 grid gap-4 md:grid-cols-3">
              {PLANS.map((p) => (
                <div
                  key={p.name}
                  className="rounded-2xl border border-gray-200 bg-white p-6"
                >
                  <h3 className="text-sm font-bold text-gray-900">{p.name}</h3>
                  <p className="mt-1 text-2xl font-bold text-gray-900">
                    {p.price}
                  </p>
                  <ul className="mt-4 space-y-2">
                    {p.items.map((t) => (
                      <li
                        key={t}
                        className="flex gap-2 text-sm text-gray-600"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-gray-500">
              有料プランは iPhone 版（準備中）から加入できるようになります。加入すると、同じアカウントで
              Web 版でも使えます。
            </p>
          </div>
        </section>

        {/* FAQ（構造化データと同じ内容を必ず画面にも出す） */}
        <section
          id="faq"
          className="scroll-mt-20 border-t border-gray-200 bg-[#f8f9fb] px-5 py-14"
        >
          <div className="mx-auto max-w-6xl">
            <h2 className="text-2xl font-bold tracking-tight text-gray-900">
              よくある質問
            </h2>
            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              {FAQ.map((f) => (
                <div
                  key={f.q}
                  className="rounded-2xl border border-gray-200 bg-white p-5"
                >
                  <h3 className="mb-1.5 text-sm font-bold text-gray-900">
                    {f.q}
                  </h3>
                  <p className="text-sm leading-relaxed text-gray-600">{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 末尾CTA */}
        <section className="px-5 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold leading-snug tracking-tight text-gray-900">
              今日の予定から、
              <br className="sm:hidden" />
              <span className="text-brand-500">始めてみませんか</span>
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-gray-600 [text-wrap:balance]">
              アカウントを作ると、すぐに使えます。基本の機能は無料です。
            </p>
            <div className="mt-7 flex justify-center">
              <a href={NEW_APP_URL} className={cta}>
                無料ではじめる
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-200 px-5 py-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <NewLogo />
            <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
              {[
                { href: NEW_APP_TERMS_URL, label: "利用規約" },
                { href: NEW_APP_PRIVACY_URL, label: "プライバシーポリシー" },
                { href: `mailto:${CONTACT_EMAIL}`, label: "お問い合わせ" },
              ].map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className="text-gray-500 transition hover:text-gray-800"
                >
                  {l.label}
                </a>
              ))}
            </nav>
          </div>
          {/* 旧ラボカレの規約類。サービスが続いているあいだは必ず置いておく */}
          <nav className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-400">
            <span>今までのラボカレ：</span>
            {[
              { href: TERMS_PATH, label: "利用規約" },
              { href: PRIVACY_PATH, label: "プライバシーポリシー" },
              { href: DATA_POLICY_PATH, label: "データの取り扱い" },
            ].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="transition hover:text-gray-700"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
