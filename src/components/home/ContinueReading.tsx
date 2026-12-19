'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { Manga } from '@/types';
import {
  getReadingProgress,
  READING_PROGRESS_EVENT,
  type ReadingProgressMap,
} from '@/lib/reading-progress';

export function ContinueReading({ items }: { items: Manga[] }) {
  const [progress, setProgress] = useState<ReadingProgressMap>({});

  useEffect(() => {
    const refresh = () => setProgress(getReadingProgress());
    refresh();
    window.addEventListener(READING_PROGRESS_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(READING_PROGRESS_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const continued = useMemo(
    () =>
      items
        .filter((manga) => progress[manga.slug])
        .sort((a, b) => progress[b.slug].timestamp - progress[a.slug].timestamp)
        .slice(0, 10),
    [items, progress],
  );

  if (!continued.length) return null;

  return (
    <section aria-labelledby="continue-reading-title">
      <h2 id="continue-reading-title" className="mb-4 text-lg font-bold">متابعة القراءة</h2>
      <div className="flex snap-x gap-3 overflow-x-auto pb-2">
        {continued.map((manga) => {
          const entry = progress[manga.slug];
          return (
            <article key={manga.id} className="w-36 shrink-0 snap-start overflow-hidden rounded-xl border bg-white dark:bg-gray-900 sm:w-44">
              <Link href={`/manga/${manga.slug}`} className="block">
                <div className="relative aspect-[2/3] bg-gray-100 dark:bg-gray-800">
                  <Image src={manga.cover} alt={manga.title} fill sizes="176px" className="object-cover" />
                </div>
                <h3 className="line-clamp-2 px-3 pt-3 text-sm font-bold">{manga.title}</h3>
              </Link>
              <div className="p-3 pt-2">
                <p className="mb-2 text-xs text-gray-500">آخر فصل: {entry.chapterNumber}</p>
                <Link
                  href={`/read/${manga.slug}/${entry.chapterNumber}`}
                  className="block rounded-lg bg-brand-600 px-3 py-2 text-center text-xs font-bold text-white"
                >
                  متابعة القراءة
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
