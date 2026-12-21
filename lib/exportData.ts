/**
 * 予定とデータの書き出し。
 *
 * 新しいアプリへ移行するにあたり、「今まで入れた予定が取り出せない」状態で
 * お知らせを出さないために用意した。ここは純粋な変換だけを持ち、ダウンロードの
 * 副作用（Blob / <a download>）は呼び出し側に置く。そうしないとテストできない。
 *
 * 出すのは2種類:
 * ・.ics  … Googleカレンダー等にそのまま取り込める。乗り換え先が何であれ使える
 * ・.json … 全テーブルの控え。新しいアプリへの取り込みにも使う
 */

import type {
  CultureMedium,
  Equipment,
  Experiment,
  Task,
  TaskDependency,
  Template,
  TemplateStep,
  Todo,
} from "@/lib/types";

/** 書き出す対象をひとまとめにしたもの */
export interface ExportBundle {
  experiments: Experiment[];
  tasks: Task[];
  todos: Todo[];
  templates: Template[];
  templateSteps: TemplateStep[];
  equipment: Equipment[];
  dependencies: TaskDependency[];
  cultureMedia: CultureMedium[];
}

/** .json の中身。新しいアプリ側が読むときの目印として format と version を持つ */
export interface BackupFile {
  format: "labocale-backup";
  version: 1;
  exported_at: string;
  app: { name: string; url: string };
  data: ExportBundle;
}

const PRODID = "-//labcale.com//Labocale//JA";

/**
 * RFC 5545 の行折り返し。
 *
 * 75**オクテット**で折る決まりなので、日本語（1文字3バイト）だと文字数で
 * 数えると必ず超える。かといってバイト列を機械的に切ると UTF-8 の途中で
 * 割れて文字化けするので、文字単位で進めながらバイト数を数える。
 * 継続行は先頭に空白1つが入るぶん、使える幅が1オクテット減る。
 */
export function foldIcsLine(line: string): string {
  const enc = new TextEncoder();
  const parts: string[] = [];
  let cur = "";
  let bytes = 0;
  let budget = 75;
  for (const ch of Array.from(line)) {
    const b = enc.encode(ch).length;
    if (bytes + b > budget && cur !== "") {
      parts.push(cur);
      cur = "";
      bytes = 0;
      budget = 74; // 先頭の空白1オクテットぶん
    }
    cur += ch;
    bytes += b;
  }
  parts.push(cur);
  return parts.join("\r\n ");
}

/** ics の値のエスケープ。順番が大事（先にバックスラッシュを処理する） */
export function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\n|\r/g, "\\n");
}

/** ISO文字列を ics の UTC 形式（20261221T010000Z）にする。壊れていれば null */
export function toIcsUtc(iso: string): string | null {
  const ms = new Date(iso).getTime();
  if (!Number.isFinite(ms)) return null;
  return new Date(ms)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

const KIND_JP: Record<string, string> = {
  operation: "実験操作",
  wait: "待機時間",
  culture: "培養時間",
};

const STATUS_JP: Record<string, string> = {
  planned: "予定",
  done: "完了",
  failed: "失敗",
};

/**
 * 予定を .ics にする。
 *
 * 日時が壊れている行は落とす（取り込み側が丸ごと受け付けなくなるのを防ぐ）。
 */
export function buildIcs(
  tasks: Task[],
  experiments: Experiment[],
  now: Date = new Date(),
): string {
  const expName = new Map(experiments.map((e) => [e.id, e.name]));
  const stamp = toIcsUtc(now.toISOString()) ?? "19700101T000000Z";

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:${PRODID}`,
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:ラボカレ",
  ];

  for (const t of tasks) {
    const start = toIcsUtc(t.start_time);
    const end = toIcsUtc(t.end_time);
    if (!start || !end) continue;

    const calendar = t.experiment_id ? expName.get(t.experiment_id) : null;
    const detail = [
      calendar ? `カレンダー: ${calendar}` : null,
      `種別: ${KIND_JP[t.task_kind] ?? t.task_kind}`,
      `状態: ${STATUS_JP[t.status] ?? t.status}`,
      t.subtitle ? `補足: ${t.subtitle}` : null,
      t.notes ? `メモ: ${t.notes}` : null,
    ]
      .filter((v): v is string => v !== null)
      .join("\n");

    lines.push(
      "BEGIN:VEVENT",
      `UID:${t.id}@labcale.com`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${escapeIcsText(t.title)}`,
      `DESCRIPTION:${escapeIcsText(detail)}`,
      `STATUS:${t.status === "failed" ? "CANCELLED" : "CONFIRMED"}`,
    );
    if (calendar) lines.push(`CATEGORIES:${escapeIcsText(calendar)}`);
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  // 末尾にも改行を置く。付けないと取り込みで最終行を落とす実装がある。
  return lines.map(foldIcsLine).join("\r\n") + "\r\n";
}

/** 全データの控え。読み書きしやすいよう整形して返す */
export function buildBackupJson(
  bundle: ExportBundle,
  now: Date = new Date(),
): string {
  const file: BackupFile = {
    format: "labocale-backup",
    version: 1,
    exported_at: now.toISOString(),
    app: { name: "ラボカレ", url: "https://labcale.com" },
    data: bundle,
  };
  return JSON.stringify(file, null, 2);
}

/** `labocale-2026-12-21.ics` のような名前を作る（日付は日本時間） */
export function exportFilename(ext: "ics" | "json", now: Date = new Date()): string {
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const y = jst.getUTCFullYear();
  const m = String(jst.getUTCMonth() + 1).padStart(2, "0");
  const d = String(jst.getUTCDate()).padStart(2, "0");
  return `labocale-${y}-${m}-${d}.${ext}`;
}
