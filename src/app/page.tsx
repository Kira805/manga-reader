import Link from 'next/link';
import { repo } from '@/lib/data';
import { MangaGrid } from '@/components/manga/MangaGrid';
import { ContinueReading } from '@/components/home/ContinueReading';

export const revalidate = 60;

function formatRelativeArabic(dateValue: string | null): string {
  if (!dateValue) return 'غير متاح';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'غير متاح';
  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  const absSeconds = Math.abs(diffSeconds);
  const formatter = new Intl.RelativeTimeFormat('ar', { numeric: 'auto' });
  if (absSeconds < 60) return formatter.format(diffSeconds, 'second');
  if (absSeconds < 3600) return formatter.format(Math.round(diffSeconds / 60), 'minute');
  if (absSeconds < 86400) return formatter.format(Math.round(diffSeconds / 3600), 'hour');
  if (absSeconds < 2592000) return formatter.format(Math.round(diffSeconds / 86400), 'day');
  if (absSeconds < 31536000) return formatter.format(Math.round(diffSeconds / 2592000), 'month');
  return formatter.format(Math.round(diffSeconds / 31536000), 'year');
}

export default async function HomePage() {
  const [{ items: latest }, { items: popular }, { items: all }, stats] = await Promise.all([
    repo.listManga({ sort: 'latest', limit: 12 }),
    repo.listManga({ sort: 'popular', limit: 12 }),
    repo.listManga({ sort: 'latest', limit: 1000 }),
    repo.getStats(),
  ]);
  const numberFormat = new Intl.NumberFormat('ar-EG');

  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 p-6 text-white">
        <h1 className="text-2xl font-bold">اقرأ أفضل المانهوا والمانجا</h1>
        <p className="mt-2 text-sm text-brand-100">منصة عربية سريعة ومريحة.</p>
        <Link href="/library" className="mt-4 inline-block rounded-lg bg-white px-5 py-2 text-sm font-bold text-brand-700">استكشف المكتبة</Link>
        <dl className="mt-6 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-white/10 px-2 py-3">
            <dt className="text-[11px] text-brand-100">عمل</dt>
            <dd className="mt-1 text-lg font-black">{numberFormat.format(stats.totalManga)}</dd>
          </div>
          <div className="rounded-xl bg-white/10 px-2 py-3">
            <dt className="text-[11px] text-brand-100">فصل</dt>
            <dd className="mt-1 text-lg font-black">{numberFormat.format(stats.totalChapters)}</dd>
          </div>
          <div className="rounded-xl bg-white/10 px-2 py-3">
            <dt className="text-[11px] text-brand-100">آخر تحديث</dt>
            <dd className="mt-1 text-sm font-bold leading-7">{formatRelativeArabic(stats.lastUpdatedAt)}</dd>
          </div>
        </dl>
      </section>
      <ContinueReading items={all} />
      <section><h2 className="mb-4 text-lg font-bold">آخر التحديثات</h2><MangaGrid items={latest} /></section>
      <section><h2 className="mb-4 text-lg font-bold">الأكثر تقييماً</h2><MangaGrid items={popular} /></section>
    </div>
  );
}
