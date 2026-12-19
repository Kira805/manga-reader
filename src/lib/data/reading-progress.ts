export interface ReadingProgressEntry {
  chapterNumber: number;
  timestamp: number;
}

export type ReadingProgressMap = Record<string, ReadingProgressEntry>;

const STORAGE_KEY = 'manga-reader:reading-progress:v1';
export const READING_PROGRESS_EVENT = 'manga-reader:reading-progress';

export function getReadingProgress(): ReadingProgressMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed as Record<string, unknown>).filter(([, value]) => {
        if (!value || typeof value !== 'object') return false;
        const entry = value as Partial<ReadingProgressEntry>;
        return Number.isFinite(entry.chapterNumber) && Number.isFinite(entry.timestamp);
      }),
    ) as ReadingProgressMap;
  } catch {
    return {};
  }
}

export function getProgressFor(slug: string): ReadingProgressEntry | undefined {
  return getReadingProgress()[slug];
}

export function saveReadingProgress(slug: string, chapterNumber: number): ReadingProgressEntry {
  const entry = { chapterNumber, timestamp: Date.now() };
  if (typeof window !== 'undefined') {
    try {
      const progress = getReadingProgress();
      progress[slug] = entry;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
      window.dispatchEvent(new CustomEvent(READING_PROGRESS_EVENT, { detail: { slug, ...entry } }));
    } catch {
      // التخزين المحلي قد يكون معطلاً؛ لا نكسر تجربة القراءة بسببه.
    }
  }
  return entry;
}
