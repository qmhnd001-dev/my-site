"use client";

import { useRef, useState } from "react";
import { FileJson, Upload, X } from "lucide-react";
import {
  parseImportedBank,
  readCustomBank,
  saveCustomBank,
  type BankQuestion,
} from "@/lib/questionBank";

interface BulkImporterProps {
  open: boolean;
  onClose: () => void;
  onSaved: (count: number) => void;
}

export function BulkImporter({ open, onClose, onSaved }: BulkImporterProps) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<BankQuestion[]>([]);
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const inspect = (value: string) => {
    setText(value);
    const result = parseImportedBank(value);
    setPreview(result.questions);
    setError(result.error ?? "");
  };

  const readFile = async (file?: File) => {
    if (!file) return;
    const content = await file.text();
    inspect(content);
  };

  const save = () => {
    if (!preview.length) {
      setError("لا توجد أسئلة صالحة للحفظ");
      return;
    }
    const existing = readCustomBank();
    const map = new Map(existing.map((question) => [question.id, question]));
    preview.forEach((question) => map.set(question.id, question));
    saveCustomBank([...map.values()]);
    onSaved(preview.length);
    setText("");
    setPreview([]);
    setError("");
    onClose();
  };

  const sample = `id,questionText,a,b,c,d,correctIndex,explanation,topic
custom-1,ما قيمة ٢ + ٣؟,٤,٥,٦,٧,1,المجموع ٥,رياضيات`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="استيراد بنك أسئلة"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-3xl border border-line bg-surface p-5 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-brand">بنوك فهم</p>
            <h2 className="text-lg font-bold">استيراد بنك أسئلة</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="focus-ring flex h-9 w-9 items-center justify-center rounded-full border border-line bg-paper"
          >
            <X size={17} />
          </button>
        </div>

        <p className="text-xs leading-7 text-muted">
          الصق JSON (مصفوفة أو كائن يحتوي questions) أو CSV. الأعمدة المطلوبة:
          id, questionText, a, b, c, d, correctIndex, explanation, topic — والرقم يبدأ من ٠.
        </p>

        <textarea
          value={text}
          onChange={(event) => inspect(event.target.value)}
          placeholder={sample}
          rows={9}
          className="focus-ring mt-3 w-full rounded-2xl border border-line bg-paper p-3 text-xs leading-6 dir-ltr text-left"
        />

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".json,.csv,application/json,text/csv"
            className="hidden"
            onChange={(event) => void readFile(event.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="focus-ring inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-xs font-bold hover:text-brand"
          >
            <Upload size={15} />
            اختيار ملف
          </button>
          <button
            type="button"
            onClick={() => inspect(sample)}
            className="focus-ring inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-xs font-bold hover:text-brand"
          >
            <FileJson size={15} />
            إدراج مثال
          </button>
          <span className="mr-auto text-xs text-muted">{preview.length} سؤالًا جاهزًا</span>
        </div>

        {error ? <p className="mt-3 text-xs text-caution">{error}</p> : null}

        <div className="mt-4 flex justify-end gap-2 border-t border-line pt-4">
          <button
            type="button"
            onClick={onClose}
            className="focus-ring rounded-xl px-4 py-2.5 text-xs font-bold text-muted"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={save}
            className="focus-ring rounded-xl bg-brand px-5 py-2.5 text-xs font-bold text-paper"
          >
            حفظ في البنك الخاص
          </button>
        </div>
      </div>
    </div>
  );
}
