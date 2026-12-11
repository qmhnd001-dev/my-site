"use client";

import { useEffect, useState } from "react";
import { ExternalLink, LoaderCircle, X } from "lucide-react";
import { mathChapterSkills } from "@/data/mathChapters";
import { withBase } from "@/lib/basePath";

interface VideoEntry {
  title: string;
  videoId: string;
}

type VideoData = Record<string, VideoEntry[]>;

interface VideoModalProps {
  open: boolean;
  topic: string;
  onClose: () => void;
}

const CHANNEL_URL = "https://www.youtube.com/@daralharf-CH/videos";

function parseVideoId(input: string): string | null {
  const trimmed = input.trim();
  const patterns = [
    /(?:v=|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/,
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match) return match[1];
  }
  return /^[A-Za-z0-9_-]{11}$/.test(trimmed) ? trimmed : null;
}

function videosForTopic(data: VideoData, topic: string): VideoEntry[] {
  const normalized = topic.trim();
  const chapters = mathChapterSkills.filter((chapter) =>
    chapter.title === normalized
      ? true
      : chapter.title.includes(normalized) || normalized.includes(chapter.title),
  );
  const tokens = normalized.split(/\s+/).filter((token) => token.length > 3);
  const matchedIds = chapters.map((chapter) => chapter.id);
  if (tokens.length) {
    mathChapterSkills.forEach((chapter) => {
      if (tokens.some((token) => chapter.title.includes(token))) matchedIds.push(chapter.id);
    });
  }
  const found = [normalized, ...new Set(matchedIds)].flatMap((key) => data[key] ?? []);
  return found.filter(
    (video, index, list) => list.findIndex((item) => item.videoId === video.videoId) === index,
  );
}

export function VideoModal({ open, topic, onClose }: VideoModalProps) {
  const [videos, setVideos] = useState<VideoEntry[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [customUrl, setCustomUrl] = useState("");

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError("");
    setSelectedId("");
    const controller = new AbortController();
    fetch(withBase("/data/videos.json"), { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`videos.json ${response.status}`);
        return response.json() as Promise<VideoData>;
      })
      .then((data) => {
        const list = videosForTopic(data, topic);
        setVideos(list);
        setSelectedId(list[0]?.videoId ?? "");
      })
      .catch((fetchError: Error) => {
        if (fetchError.name !== "AbortError") setError("تعذّر قراءة قائمة الفيديوهات.");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [open, topic]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const loadCustom = () => {
    const videoId = parseVideoId(customUrl);
    if (!videoId) {
      setError("رابط يوتيوب غير صالح. الصق رابط فيديو أو معرّفًا مكوّنًا من ١١ حرفًا.");
      return;
    }
    setError("");
    setVideos((previous) => [
      { title: "فيديو من رابطك", videoId },
      ...previous.filter((item) => item.videoId !== videoId),
    ]);
    setSelectedId(videoId);
    setCustomUrl("");
  };

  if (!open) return null;
  const selected = videos.find((video) => video.videoId === selectedId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="فيديو الشرح"
      onClick={onClose}
    >
      <div
        className="max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-line bg-surface p-4 shadow-2xl sm:p-5"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold text-brand">قناة daralharf على يوتيوب</p>
            <h2 className="mt-1 text-lg font-bold">فيديو الشرح: {topic}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الفيديو"
            className="focus-ring flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-paper hover:text-caution"
          >
            <X size={19} />
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl bg-night">
          {selected ? (
            <iframe
              key={selected.videoId}
              title={selected.title}
              src={`https://www.youtube-nocookie.com/embed/${selected.videoId}?rel=0`}
              className="aspect-video w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="flex aspect-video flex-col items-center justify-center gap-3 px-4 text-center text-sm text-night-ink/80">
              {loading ? <LoaderCircle size={22} className="animate-spin" /> : null}
              <p>{loading ? "جارٍ تحميل الفيديوهات…" : error || "لا يوجد فيديو مضاف لهذا الدرس بعد"}</p>
              <a
                href={CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring inline-flex items-center gap-2 rounded-xl bg-paper px-4 py-2.5 text-xs font-bold text-night"
              >
                شاهد على قناة daralharf
                <ExternalLink size={14} />
              </a>
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <input
              value={customUrl}
              onChange={(event) => setCustomUrl(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") loadCustom();
              }}
              placeholder="الصق رابط يوتيوب مخصص…"
              className="focus-ring h-10 w-full rounded-xl border border-line bg-paper px-3 text-xs"
            />
          </div>
          <button
            type="button"
            onClick={loadCustom}
            className="focus-ring rounded-xl bg-brand px-4 py-2 text-xs font-bold text-paper"
          >
            عرض الرابط
          </button>
        </div>

        {error ? <p className="mt-2 text-xs text-caution">{error}</p> : null}

        {!videos.length ? (
          <a
            href={CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring mt-4 inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-xs font-bold text-muted hover:text-brand"
          >
            افتح قناة daralharf على يوتيوب
            <ExternalLink size={14} />
          </a>
        ) : (
          <div className="mt-4">
            <p className="mb-2 text-xs font-bold text-muted">الفيديوهات المتاحة ({videos.length})</p>
            <div className="grid max-h-40 gap-2 overflow-y-auto sm:grid-cols-2">
              {videos.map((video) => (
                <button
                  key={video.videoId}
                  type="button"
                  onClick={() => setSelectedId(video.videoId)}
                  className={`focus-ring flex items-center gap-2 rounded-xl border px-3 py-2.5 text-right text-xs ${
                    video.videoId === selectedId
                      ? "border-brand bg-brand/10 text-brand"
                      : "border-line bg-paper text-muted hover:text-ink"
                  }`}
                >
                  <span className="flex-1 leading-5">{video.title}</span>
                  <ExternalLink size={13} className="shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
