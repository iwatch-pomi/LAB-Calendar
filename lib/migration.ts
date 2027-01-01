/**
 * 新しいラボカレへの移行と、このサービスの終了のお知らせ。
 *
 * 同じ趣旨をアプリ内のバナー・公式サイトの最上部・マイページの書き出し・メールの
 * 4か所で出すので、文面をここに集める。画面ごとに書き分けると、日付や URL が
 * 変わったときに必ずどこかが古いまま残る。
 *
 * 告知の立て付け:
 * ・名前は「ラボカレ」のまま、作り直したものへ移る
 * ・このサービス（labcale.com の旧版）は SHUTDOWN_DATE で終了する
 * ・それまでに「データの書き出し」で .json を保存し、新しいラボカレで取り込んでもらう
 *   （新しいラボカレの「設定 → 旧ラボカレから引き継ぐ」。Web 版で取り込む）
 *
 * 見出しは「今も使える」ことを先に出し、終了日と引き継ぎの案内はそのすぐ下に置く。
 *
 * 「新しいカレンダーアプリ」とは書かないこと。別物に乗り換えるのではなく、
 * ラボカレそのものが作り直される、という立て付けにしている。
 */

/** 終了日（この日の終わりまで使える）。変えるときはここだけ直す */
export const SHUTDOWN_DATE = "2027-01-31";

/** 新しいラボカレ（Web 版）。終了後は labcale.com もこちらに切り替える */
export const NEW_APP_URL = "https://labcale.web.app";

/** 新しいラボカレの利用規約・プライバシーポリシー（旧ラボカレの /terms・/privacy とは別） */
export const NEW_APP_TERMS_URL = "https://about.labcale.com/terms.html";
export const NEW_APP_PRIVACY_URL = "https://about.labcale.com/privacy.html";

const [y, m, d] = SHUTDOWN_DATE.split("-").map(Number);
const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

/** 画面に出す終了日（例：2027年1月31日（日）） */
export const SHUTDOWN_LABEL = `${y}年${m}月${d}日（${
  WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]
}）`;

/** 旧ラボカレのデータを消す期限（公式サイトのお知らせ・メールに出す） */
export const DATA_DELETION_LABEL = "2027年2月28日";

/** 見出しにあたる一文。「終了」から始めると今すぐ使えなくなるように見えるので、使えることを先に言う */
export const MIGRATION_SHORT = `このラボカレは、${SHUTDOWN_LABEL}まで今までどおり使えます。`;

/** 何をしてほしいのか（いちばん伝えたいところ） */
export const MIGRATION_DETAIL =
  "その日で終了し、新しいラボカレに切り替わります。それまでにマイページの「データの書き出し」で「すべて（.json）」を保存し、新しいラボカレで取り込んでください。";

/** 新しいラボカレがどこにあるか */
export const MIGRATION_PLATFORMS =
  "新しいラボカレは Web 版を公開中です。Android は「ホーム画面に追加」すると、アプリのように使えます（iPhone版は準備中）。";
