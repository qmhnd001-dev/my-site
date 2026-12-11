import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="card flex flex-col items-center gap-4 px-6 py-20 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
        <Compass size={26} />
      </span>
      <h1 className="text-2xl font-bold">لم نجد هذه الصفحة</h1>
      <p className="max-w-sm text-sm leading-7 text-muted">
        ربما تغيّر مسار المهارة أو لم يكن موجودًا. عد إلى المكتبة واختر مهارة أخرى.
      </p>
      <Link
        href="/library"
        className="focus-ring mt-2 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-xs font-bold text-paper"
      >
        العودة إلى المكتبة
        <ArrowLeft size={15} />
      </Link>
    </div>
  );
}
