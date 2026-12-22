import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { TeacherDashboard } from "@/components/TeacherDashboard";
import { TeacherLoginScreen } from "@/components/TeacherLoginScreen";
import { TeacherClosedScreen } from "@/components/TeacherClosedScreen";
import { RoleGate } from "@/components/RoleGate";
import { TEACHER_ENABLED } from "@/lib/authGate";

// ログイン後の画面なので検索結果には出さない
export const metadata: Metadata = {
  title: "学生の予定を確認",
  robots: { index: false, follow: false },
};

/**
 * 教授・指導者向けの管理画面。
 * 未ログイン時はカレンダーへリダイレクトせず、独立したログイン画面をその場で描画する
 * （/app の「未ログインはゲストモードでその場に留まる」パターンと同じ形）。
 *
 * 現在は TEACHER_ENABLED=false で閉じており、案内だけを出す。再開するときは
 * フラグを戻せばよく、以下のコードはそのまま動く。
 */
export default async function TeacherPage() {
  // 管理画面を閉じている間は、ログインの有無にかかわらず案内だけを出す
  // （lib/authGate.ts）。404 にせず、カレンダーへの導線を残す。
  if (!TEACHER_ENABLED) return <TeacherClosedScreen />;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return <TeacherLoginScreen />;

  return (
    <>
      <RoleGate />
      <TeacherDashboard userEmail={user.email ?? ""} />
    </>
  );
}
