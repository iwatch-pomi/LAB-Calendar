"use client";

import { useState } from "react";
import { Download, Calendar, FileJson } from "lucide-react";
import {
  useExperiments,
  useTasks,
  useTodos,
  useTemplates,
  useTemplateSteps,
  useEquipment,
  useDependencies,
  useCultureMedia,
} from "@/lib/queries";
import {
  buildBackupJson,
  buildIcs,
  exportFilename,
  type ExportBundle,
} from "@/lib/exportData";

/**
 * 予定とデータの書き出し。
 *
 * 新しいアプリへ移行するので、「入れた予定が取り出せない」状態をなくすために
 * 用意した。変換そのものは lib/exportData.ts にあり、ここは取得と保存だけを持つ。
 *
 * 取得はすべて既存のフックを使う。画面のどこかで一度でも読んでいれば
 * キャッシュから返るので、押してから待たされることはあまりない。
 */
export function DataExportSection() {
  const experimentsQ = useExperiments();
  const tasksQ = useTasks();
  const todosQ = useTodos();
  const templatesQ = useTemplates();
  const templateStepsQ = useTemplateSteps();
  const equipmentQ = useEquipment();
  const dependenciesQ = useDependencies();
  const cultureMediaQ = useCultureMedia();

  const [done, setDone] = useState<"ics" | "json" | null>(null);

  const bundle: ExportBundle = {
    experiments: experimentsQ.data ?? [],
    tasks: tasksQ.data ?? [],
    todos: todosQ.data ?? [],
    templates: templatesQ.data ?? [],
    templateSteps: templateStepsQ.data ?? [],
    equipment: equipmentQ.data ?? [],
    dependencies: dependenciesQ.data ?? [],
    cultureMedia: cultureMediaQ.data ?? [],
  };

  const loading =
    experimentsQ.isLoading ||
    tasksQ.isLoading ||
    todosQ.isLoading ||
    templatesQ.isLoading;

  /** Blob を作って <a download> を押させる。ここだけが副作用 */
  function save(text: string, filename: string, mime: string) {
    const url = URL.createObjectURL(new Blob([text], { type: mime }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    // すぐ revoke するとダウンロードが始まる前に消えるブラウザがある
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  function downloadIcs() {
    const now = new Date();
    save(
      buildIcs(bundle.tasks, bundle.experiments, now),
      exportFilename("ics", now),
      "text/calendar;charset=utf-8",
    );
    setDone("ics");
  }

  function downloadJson() {
    const now = new Date();
    save(
      buildBackupJson(bundle, now),
      exportFilename("json", now),
      "application/json;charset=utf-8",
    );
    setDone("json");
  }

  return (
    <section className="mb-6 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
      <div className="mb-3 flex items-center gap-1.5">
        <Download className="h-4 w-4 text-gray-400 dark:text-gray-500" />
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
          データの書き出し
        </h2>
      </div>

      <p className="mb-3 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
        登録した予定とデータを、いつでも手元に保存できます。
        新しいアプリへの移行にもお使いいただけます。
      </p>

      <div className="grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={downloadIcs}
          disabled={loading}
          className="flex items-start gap-2.5 rounded-xl border border-gray-200 p-3 text-left transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800"
        >
          <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-gray-800 dark:text-gray-100">
              予定（.ics）
            </span>
            <span className="mt-0.5 block text-xs leading-relaxed text-gray-500 dark:text-gray-400">
              Googleカレンダーなどにそのまま取り込めます
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={downloadJson}
          disabled={loading}
          className="flex items-start gap-2.5 rounded-xl border border-gray-200 p-3 text-left transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800"
        >
          <FileJson className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-gray-800 dark:text-gray-100">
              すべて（.json）
            </span>
            <span className="mt-0.5 block text-xs leading-relaxed text-gray-500 dark:text-gray-400">
              ToDo・テンプレート・継代培養の記録も含む控えです
            </span>
          </span>
        </button>
      </div>

      {loading && (
        <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">
          読み込み中…
        </p>
      )}

      {done && !loading && (
        <p className="mt-2 text-xs text-brand-600 dark:text-brand-400">
          {done === "ics"
            ? `予定 ${bundle.tasks.length} 件を書き出しました。`
            : "すべてのデータを書き出しました。"}
        </p>
      )}
    </section>
  );
}
