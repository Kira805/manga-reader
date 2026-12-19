import Link from 'next/link';
import Image from 'next/image';
import type { Manga } from '@/types';
import { TYPE_LABELS, STATUS_LABELS } from '@/lib/data';
import { ContinueButton } from './ContinueButton';

export function MangaCard({ manga }: { manga: Manga }) {
  return (
    <article className="group overflow-hidden rounded-xl border bg-white transition hover:shadow-lg dark:bg-gray-900">
      <Link href={`/manga/${manga.slug}`} className="block">
        <div className="relative aspect-[2/3] overflow-hidden bg-gray-100 dark:bg-gray-800">
          <Image src={manga.cover} alt={manga.title} fill sizes="(max-width:640px) 50vw, 20vw" className="object-cover transition group-hover:scale-105" />
          <span className="absolute right-2 top-2 rounded-md bg-black/70 px-2 py-0.5 text-[10px] text-white">{TYPE_LABELS[manga.type]}</span>
        </div>
        <div className="p-3 pb-0">
          <h3 className="line-clamp-2 text-sm font-bold">{manga.title}</h3>
          {manga.latestChapter && <p className="mt-1 text-xs text-gray-500">الفصل {manga.latestChapter.number}</p>}
          <div className="mt-2 flex justify-between text-[11px]">
            <span className="rounded bg-brand-100 px-1.5 py-0.5 text-brand-700 dark:bg-brand-950 dark:text-brand-300">{STATUS_LABELS[manga.status]}</span>
            <span className="text-gray-400">{manga.chaptersCount} فصل</span>
          </div>
        </div>
      </Link>
      <div className="px-3 pb-3">
        <ContinueButton slug={manga.slug} compact />
      </div>
    </article>
  );
}
