'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getProgressFor, READING_PROGRESS_EVENT } from '@/lib/reading-progress';

export function ContinueButton({ slug, compact = false }: { slug: string; compact?: boolean }) {
  const [chapter, setChapter] = useState<number | null>(null);

  useEffect(() => {
    const refresh = () => setChapter(getProgressFor(slug)?.chapterNumber ?? null);
    refresh();
    window.addEventListener(READING_PROGRESS_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(READING_PROGRESS_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [slug]);

  if (chapter === null) return null;

  return compact ? (
    <Link
      href={`/read/${slug}/${chapter}`}
      className="mt-2 block rounded-lg bg-brand-600 px-3 py-1.5 text-center text-[11px] font-bold text-white"
    >
      متابعة الفصل {chapter}
    </Link>
  ) : (
    <Link
      href={`/read/${slug}/${chapter}`}
      className="inline-block rounded-lg border border-brand-600 px-6 py-2.5 text-sm font-bold text-brand-700 dark:text-brand-100"
    >
      متابعة من حيث توقفت — الفصل {chapter}
    </Link>
  );
}
