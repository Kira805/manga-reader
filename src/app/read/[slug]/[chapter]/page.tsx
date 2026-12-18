import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { repo } from '@/lib/data';
export const dynamic = 'force-dynamic';
export default async function Page({ params }: { params: { slug: string; chapter: string } }) {
  const num = parseInt(params.chapter);
  const ch = await repo.getChapter(params.slug, num);
  if (!ch) notFound();
  return (
    <div className="mx-auto max-w-3xl">
      <div className="sticky top-14 z-20 -mx-4 mb-4 flex justify-between border-b bg-white/95 px-4 py-2 dark:bg-gray-950/95">
        <Link href={`/manga/${ch.mangaSlug}`} className="text-sm">← {ch.mangaTitle}</Link>
        <span className="text-xs text-gray-500">الفصل {ch.number}</span>
      </div>
      <div className="space-y-1">
        {ch.pages.map((url, i) => (
          <Image key={i} src={url} alt={`صفحة ${i+1}`} width={800} height={1200} sizes="768px" loading={i < 2 ? 'eager' : 'lazy'} priority={i < 2} className="w-full h-auto" />
        ))}
      </div>
      <nav className="mt-8 flex justify-between pb-6">
        {ch.prevChapter ? <Link href={`/read/${ch.mangaSlug}/${ch.prevChapter}`} className="rounded-lg border px-4 py-2 text-sm">→ السابق</Link> : <span />}
        {ch.nextChapter ? <Link href={`/read/${ch.mangaSlug}/${ch.nextChapter}`} className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white">التالي ←</Link> : <span />}
      </nav>
    </div>
  );
}
