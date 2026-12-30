import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

// SNS やチャットに貼られたときのカード画像。
// public/ に画像を置かずに済むよう next/og で生成する。
export const runtime = "edge";
export const alt = "ラボカレ｜研究室のスケジュール管理アプリ";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  // 新しいラボカレのロゴ（公式サイトは新しいほうの紹介なので、「研」のロゴは使わない）
  const logo = await fetch(new URL("./og-logo.png", import.meta.url)).then(
    (r) => r.arrayBuffer(),
  );
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
          padding: 80,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            // satori は ArrayBuffer をそのまま受け取れる（型だけ string なので合わせる）
            src={logo as unknown as string}
            alt=""
            width={96}
            height={96}
          />
          <div style={{ fontSize: 72, fontWeight: 700, color: "#1f2937" }}>
            {SITE_NAME}
          </div>
        </div>
        <div
          style={{
            marginTop: 40,
            fontSize: 40,
            fontWeight: 700,
            color: "#374151",
            textAlign: "center",
          }}
        >
          実験が押しても、すぐ立て直せる。
        </div>
        <div
          style={{
            marginTop: 20,
            fontSize: 26,
            color: "#6b7280",
            textAlign: "center",
          }}
        >
          研究室で過ごす学生・研究者のためのスケジュールアプリ
        </div>
      </div>
    ),
    size,
  );
}
