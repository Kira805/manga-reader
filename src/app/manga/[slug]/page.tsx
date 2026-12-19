import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { repo, TYPE_LABELS, STATUS_LABELS } from '@/lib/data';
import { ContinueButton } from '@/components/manga/ContinueButton';
export const revalidate = 60;
export default async function Page({ params }: { params: { slug: string } }) {
  const manga = await repo.getMangaBySlug(params.slug);
  if (!manga) notFound();
  const first = manga.chapters[manga.chapters.length - 1];
  const totalPages = manga.chapters.reduce((sum, chapter) => sum + (chapter.pageCount || 0), 0);
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-6 sm:flex-row">
        <div className="mx-auto w-40 sm:mx-0 sm:w-56 relative aspect-[2/3] overflow-hidden rounded-xl border bg-gray-100 dark:bg-gray-800">
          <Image src={manga.cover} alt={manga.title} fill sizes="224px" className="object-cover" priority />
        </div>
        <div className="flex-1 space-y-3">
          <h1 className="text-2xl font-bold">{manga.title}</h1>
          <div className="flex gap-2 text-xs">
            <span className="rounded bg-brand-100 px-2 py-1 text-brand-800 dark:bg-brand-950 dark:text-brand-300">{TYPE_LABELS[manga.type]}</span>
            <span className="rounded bg-gray-100 px-2 py-1 dark:bg-gray-800">{STATUS_LABELS[manga.status]}</span>
            {manga.rating && <span className="rounded bg-yellow-100 px-2 py-1 text-yellow-800">⭐ {manga.rating}</span>}
            <span className="rounded bg-gray-100 px-2 py-1 dark:bg-gray-800">{new Intl.NumberFormat('ar-EG').format(totalPages)} صفحة</span>
          </div>
          <p className="text-sm text-gray-700 dark:text-gray-300">{manga.description}</p>
          <div className="flex gap-2 flex-wrap">
            {manga.genres.map(g => <Link key={g.id} href={`/library?genre=${g.slug}`} className="rounded-full border px-3 py-1 text-xs">{g.name}</Link>)}
          </div>
          <div className="flex flex-wrap gap-3">
            {first && <Link href={`/read/${manga.slug}/${first.number}`} className="inline-block rounded-lg bg-brand-600 px-6 py-2.5 text-sm font-bold text-white">ابدأ القراءة</Link>}
            <ContinueButton slug={manga.slug} />
          </div>
        </div>
      </div>
      <section>
        <h2 className="mb-3 text-lg font-bold">الفصول ({manga.chapters.length})</h2>
        <ul className="divide-y overflow-hidden rounded-xl border bg-white dark:bg-gray-900">
          {manga.chapters.map(ch => (
            <li key={ch.id}><Link href={`/read/${manga.slug}/${ch.number}`} className="flex justify-between px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800">
              <span className="text-sm">الفصل {ch.number}{ch.title ? ` — ${ch.title}` : ''}</span>
              <span className="text-xs text-gray-400">اقرأ ←</span>
            </Link></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
