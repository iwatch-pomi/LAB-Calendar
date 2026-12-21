import { describe, it, expect } from "vitest";
import {
  buildBackupJson,
  buildIcs,
  escapeIcsText,
  exportFilename,
  foldIcsLine,
  toIcsUtc,
  type ExportBundle,
} from "./exportData";
import type { Experiment, Task } from "./types";

const enc = new TextEncoder();

function task(over: Partial<Task> = {}): Task {
  return {
    id: "t1",
    user_id: "u1",
    experiment_id: null,
    title: "本培養 開始",
    subtitle: null,
    start_time: "2026-12-21T01:00:00.000Z",
    end_time: "2026-12-21T02:00:00.000Z",
    status: "planned",
    equipment_id: null,
    needs_reservation: false,
    is_wait: false,
    task_kind: "operation",
    template_step_id: null,
    notes: null,
    created_at: "2026-12-01T00:00:00.000Z",
    ...over,
  };
}

function experiment(over: Partial<Experiment> = {}): Experiment {
  return {
    id: "e1",
    user_id: "u1",
    template_id: null,
    name: "大腸菌タンパク質発現",
    status: "in_progress",
    current_step: 1,
    total_steps: 5,
    color: "emerald",
    archived: false,
    created_at: "2026-12-01T00:00:00.000Z",
    ...over,
  };
}

describe("foldIcsLine", () => {
  it("75オクテット以内なら折らない", () => {
    const line = "SUMMARY:short";
    expect(foldIcsLine(line)).toBe(line);
  });

  it("どの行も75オクテットを超えない", () => {
    const line = "DESCRIPTION:" + "あ".repeat(200);
    for (const out of foldIcsLine(line).split("\r\n")) {
      expect(enc.encode(out).length).toBeLessThanOrEqual(75);
    }
  });

  it("継続行は空白1つで始まる", () => {
    const out = foldIcsLine("SUMMARY:" + "x".repeat(200)).split("\r\n");
    expect(out.length).toBeGreaterThan(1);
    for (const cont of out.slice(1)) expect(cont.startsWith(" ")).toBe(true);
  });

  it("折っても日本語が壊れない（畳み直すと元に戻る）", () => {
    const body = "実験Aの予定です。".repeat(30);
    const line = "DESCRIPTION:" + body;
    const unfolded = foldIcsLine(line).split("\r\n ").join("");
    expect(unfolded).toBe(line);
  });

  it("絵文字（サロゲートペア）を割らない", () => {
    const line = "SUMMARY:" + "🧪".repeat(40);
    const unfolded = foldIcsLine(line).split("\r\n ").join("");
    expect(unfolded).toBe(line);
    expect(unfolded).not.toContain("\uFFFD");
  });
});

describe("escapeIcsText", () => {
  it("バックスラッシュを先に処理する", () => {
    expect(escapeIcsText("a\\b")).toBe("a\\\\b");
  });
  it("セミコロンとカンマを逃がす", () => {
    expect(escapeIcsText("a;b,c")).toBe("a\\;b\\,c");
  });
  it("改行を \\n にする", () => {
    expect(escapeIcsText("a\r\nb\nc")).toBe("a\\nb\\nc");
  });
});

describe("toIcsUtc", () => {
  it("ISOをUTC形式にする", () => {
    expect(toIcsUtc("2026-12-21T01:00:00.000Z")).toBe("20261221T010000Z");
  });
  it("壊れた日時は null", () => {
    expect(toIcsUtc("not a date")).toBeNull();
  });
});

describe("buildIcs", () => {
  const now = new Date("2026-12-21T00:00:00.000Z");

  it("VCALENDAR で囲む", () => {
    const ics = buildIcs([task()], [], now);
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
  });

  it("CRLF で区切る", () => {
    const ics = buildIcs([task()], [], now);
    expect(ics.includes("\r\n")).toBe(true);
    expect(ics.replace(/\r\n/g, "")).not.toContain("\n");
  });

  it("予定1件につき VEVENT が1つ", () => {
    const ics = buildIcs([task({ id: "a" }), task({ id: "b" })], [], now);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2);
  });

  it("日時が壊れた予定は落とす（取り込み全体を壊さないため）", () => {
    const ics = buildIcs([task({ id: "ok" }), task({ id: "ng", end_time: "x" })], [], now);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1);
    expect(ics).toContain("UID:ok@labcale.com");
  });

  it("カレンダー名を説明と CATEGORIES に入れる", () => {
    const ics = buildIcs([task({ experiment_id: "e1" })], [experiment()], now);
    expect(ics).toContain("CATEGORIES:");
    expect(unfold(ics)).toContain("カレンダー: 大腸菌タンパク質発現");
  });

  it("失敗した予定は CANCELLED", () => {
    expect(buildIcs([task({ status: "failed" })], [], now)).toContain("STATUS:CANCELLED");
  });

  it("予定が無くても壊れた ics にならない", () => {
    const ics = buildIcs([], [], now);
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).not.toContain("BEGIN:VEVENT");
  });

  it("題名のセミコロンを逃がす", () => {
    const ics = unfold(buildIcs([task({ title: "A;B" })], [], now));
    expect(ics).toContain("SUMMARY:A\\;B");
  });
});

/** 折り返しを畳み直して1行に戻す（中身の検査用） */
function unfold(ics: string): string {
  return ics.split("\r\n ").join("");
}

describe("buildBackupJson", () => {
  const empty: ExportBundle = {
    experiments: [],
    tasks: [],
    todos: [],
    templates: [],
    templateSteps: [],
    equipment: [],
    dependencies: [],
    cultureMedia: [],
  };

  it("目印と中身を持つ", () => {
    const parsed = JSON.parse(
      buildBackupJson({ ...empty, tasks: [task()] }, new Date("2026-12-21T00:00:00.000Z")),
    );
    expect(parsed.format).toBe("labocale-backup");
    expect(parsed.version).toBe(1);
    expect(parsed.exported_at).toBe("2026-12-21T00:00:00.000Z");
    expect(parsed.data.tasks).toHaveLength(1);
  });

  it("空でも読める JSON になる", () => {
    expect(() => JSON.parse(buildBackupJson(empty))).not.toThrow();
  });
});

describe("exportFilename", () => {
  it("日本時間の日付を使う", () => {
    // UTC 12/20 16:00 は JST では 12/21 01:00
    expect(exportFilename("ics", new Date("2026-12-20T16:00:00.000Z"))).toBe(
      "labocale-2026-12-21.ics",
    );
  });
  it("拡張子を変えられる", () => {
    expect(exportFilename("json", new Date("2026-12-21T03:00:00.000Z"))).toBe(
      "labocale-2026-12-21.json",
    );
  });
});
