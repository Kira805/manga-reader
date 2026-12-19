import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { repo } from '@/lib/data';
import { MarkReadButton } from '@/components/reader/MarkReadButton';

export const dynamic = 'force-dynamic';

export default async function Page({ params }: { params: { slug: string; chapter: string } }) {
  const num = parseInt(params.chapter);
  const [ch, manga] = await Promise.all([
    repo.getChapter(params.slug, num),
    repo.getMangaBySlug(params.slug),
  ]);
  if (!ch) notFound();

  const nextChapter = manga?.chapters.find((chapter) => chapter.number === ch.nextChapter);
  const prevChapter = manga?.chapters.find((chapter) => chapter.number === ch.prevChapter);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="sticky top-14 z-20 -mx-4 mb-4 flex justify-between border-b bg-white/95 px-4 py-2 dark:bg-gray-950/95">
        <Link href={`/manga/${ch.mangaSlug}`} className="text-sm">← {ch.mangaTitle}</Link>
        <span className="text-xs text-gray-500">الفصل {ch.number}</span>
      </div>
      <div className="space-y-1">
        {ch.pages.map((url, i) => (
          <Image
            key={i}
            src={url}
            alt={`صفحة ${i + 1}`}
            width={800}
            height={1200}
            sizes="768px"
            loading={i < 2 ? 'eager' : 'lazy'}
            priority={i < 2}
            className="h-auto w-full"
          />
        ))}
      </div>

      <section className="mt-8 space-y-4 pb-8" aria-label="التنقل بين الفصول">
        <MarkReadButton slug={ch.mangaSlug} chapterNumber={ch.number} />
        {ch.nextChapter ? (
          <Link
            href={`/read/${ch.mangaSlug}/${ch.nextChapter}`}
            className="block rounded-2xl bg-brand-600 px-6 py-5 text-center text-white shadow-sm transition hover:bg-brand-700"
          >
            <span className="block text-lg font-black">الفصل التالي ←</span>
            <span className="mt-1 block text-sm text-brand-100">
              الفصل {ch.nextChapter}{nextChapter?.title ? ` — ${nextChapter.title}` : ''}
            </span>
          </Link>
        ) : (
          <div className="rounded-2xl border border-dashed px-6 py-6 text-center">
            <p className="font-bold">لا توجد فصول جديدة</p>
            <p className="mt-1 text-sm text-gray-500">وصلت إلى أحدث فصل متاح حالياً.</p>
            <Link
              href={`/manga/${ch.mangaSlug}`}
              className="mt-4 inline-block rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white"
            >
              العودة للتفاصيل
            </Link>
          </div>
        )}
        {ch.prevChapter && (
          <Link
            href={`/read/${ch.mangaSlug}/${ch.prevChapter}`}
            className="block rounded-2xl border bg-white px-6 py-4 text-center transition hover:border-brand-600 dark:bg-gray-900"
          >
            <span className="block font-bold">→ الفصل السابق</span>
            <span className="mt-1 block text-sm text-gray-500">
              الفصل {ch.prevChapter}{prevChapter?.title ? ` — ${prevChapter.title}` : ''}
            </span>
          </Link>
        )}
      </section>
    </div>
  );
}
