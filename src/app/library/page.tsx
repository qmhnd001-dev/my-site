"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import LibraryView from "@/components/library-view";
import type { TrackId } from "@/data/curriculum";

function parseTrack(value?: string | null): TrackId | "all" {
  if (value === "kommi" || value === "lafzi" || value === "tahsili") return value;
  return "all";
}

function parseFilter(value?: string | null): "all" | "mastered" | "progress" | "new" {
  if (value === "mastered" || value === "progress" || value === "new") return value;
  return "all";
}

function LibraryPageContent() {
  const params = useSearchParams();
  return (
    <LibraryView
      initialTrack={parseTrack(params.get("track"))}
      initialFilter={parseFilter(params.get("filter"))}
    />
  );
}

export default function LibraryPage() {
  return (
    <Suspense fallback={<div className="card p-10 text-center text-sm text-muted">جارٍ تحميل المكتبة…</div>}>
      <LibraryPageContent />
    </Suspense>
  );
}
