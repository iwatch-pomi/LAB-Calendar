/**
 * 公式サイト（`/`）の共通情報。metadata / sitemap / robots / 構造化データで
 * 同じ値を使い回すためにここへ集める。
 */

/**
 * 公開URL。canonical と OG画像の絶対URL化に使う。
 *
 * `VERCEL_URL` はデプロイごとに変わるハッシュ付きURLなので使わない
 * （canonical がプレビュー用ドメインを指してしまう）。本番ドメインが入る
 * `VERCEL_PROJECT_PRODUCTION_URL` を使い、独自ドメインは
 * NEXT_PUBLIC_SITE_URL で明示的に上書きしてもらう。
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const SITE_NAME = "ラボカレ";

/**
 * 運営者の表記と連絡先。
 *
 * 利用規約・プライバシーポリシー・フッター・設定画面が同じ値を参照する。
 * 連絡先が変わったときに直すのはここ1箇所だけで済むようにしている
 * （文書の中に直接書くと、必ずどこかが古いまま残る）。
 */
export const OPERATOR_NAME = "ラボカレ運営";
export const CONTACT_EMAIL = "iwase.workslab@gmail.com";

/** 法務関連ページのパス。リンクを張る側はこれを使う */
export const TERMS_PATH = "/terms";
export const PRIVACY_PATH = "/privacy";
/** データの取り扱いガイドライン。規約より先に読んでほしいので別ページにしている */
export const DATA_POLICY_PATH = "/data-policy";
/** マイページ（データの書き出し・設定・退会） */
export const PROFILE_PATH = "/profile";

// 公式サイト（/）は新しいラボカレの紹介なので、題名・説明・FAQ も新しいほうに合わせる
export const SITE_TITLE =
  "ラボカレ｜研究室のスケジュール管理アプリ（実験・ゼミ・ToDo）";

export const SITE_DESCRIPTION =
  "研究室で過ごす学生・研究者のためのスケジュールアプリ。実験・ゼミ・授業の予定を15分単位で組み立てて、作業が延びてもボタン一つで組み直せます。ToDo の自動配置、培養管理、時間割も。";

/**
 * sitemap の lastModified。ビルドのたびに `new Date()` で更新すると
 * 「毎回変わるサイト」と見なされて信用されないので、内容を実際に更新した
 * ときだけ手で書き換える。
 */
export const SITE_LAST_MODIFIED = new Date("2026-12-30");

/** 検索エンジンに見せない（ログインが要る）パス */
export const PRIVATE_PATHS = [
  "/app",
  "/teacher",
  "/profile",
  "/shared",
  "/lab",
  "/culture",
  "/archive",
  "/auth",
  "/login",
  "/reset-password",
];

/** よくある質問（新しいラボカレについて）。画面にも出し、同じ内容を FAQPage の構造化データにも使う */
export const FAQ: { q: string; a: string }[] = [
  {
    q: "無料で使えますか？",
    a: "はい。予定・ToDo・予定の自動調整・培養管理などの基本の機能は、無料で使えます。Googleカレンダー連携と AIアシスタントは有料プランの機能です。",
  },
  {
    q: "登録は必要ですか？",
    a: "必要です。メールアドレス・Google・Apple のどれかでアカウントを作ると使えます。同じアカウントでサインインすれば、パソコンでもスマホでも同じ予定が見られます。",
  },
  {
    q: "普通のカレンダーアプリと何が違いますか？",
    a: "予定を「ずらせない予定」と「ずらせる予定」に分けて入れられます。実験が延びたときは、ボタン一つで、ずらせる予定だけがまとめて後ろへ動きます。ToDo も、空いている時間に自動で入れられます。",
  },
  {
    q: "生物系以外でも使えますか？",
    a: "使えます。培養管理のような分野ごとの機能はアドオンになっていて、必要なものだけをオンにできます。",
  },
  {
    q: "スマートフォンでも使えますか？",
    a: "使えます。ブラウザで開くと、画面の幅に合わせて表示が切り替わります。iPhone 版のアプリは準備中です。",
  },
  {
    q: "今までのラボカレのデータは引き継げますか？",
    a: "引き継げます。今までのラボカレのマイページで「すべて（.json）」を保存し、新しいラボカレの「設定 → 旧ラボカレから引き継ぐ」で読み込んでください。くわしくは、このページの一番上の「引き継ぎ方とご注意」をご覧ください。",
  },
  {
    q: "研究データを入れても大丈夫ですか？",
    a: "ラボカレは「いつ・何をするか」を管理する道具なので、測定値や未公開の結果、被験者の個人情報などは入力しないでください。予定名は「実験A-3」のような符号にして、数値や詳細は研究室の保管場所に置くことをおすすめしています。",
  },
];
