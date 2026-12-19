'use client';

import { useEffect, useState } from 'react';
import { getProgressFor, saveReadingProgress } from '@/lib/reading-progress';

export function MarkReadButton({ slug, chapterNumber }: { slug: string; chapterNumber: number }) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(getProgressFor(slug)?.chapterNumber === chapterNumber);
  }, [slug, chapterNumber]);

  return (
    <button
      type="button"
      onClick={() => {
        saveReadingProgress(slug, chapterNumber);
        setSaved(true);
      }}
      className="w-full rounded-xl border border-brand-600 px-5 py-3 text-sm font-bold text-brand-700 transition hover:bg-brand-50 dark:text-brand-100 dark:hover:bg-brand-950"
      aria-live="polite"
    >
      {saved ? '✓ تم حفظ تقدمك في هذا الفصل' : 'تحديد كمقروء وحفظ التقدم'}
    </button>
  );
}
