import type { Manga } from '@/types';
import { MangaCard } from './MangaCard';
export function MangaGrid({ items }: { items: Manga[] }) {
  if (!items.length) return <div className="rounded-xl border border-dashed py-16 text-center text-gray-500">لا توجد نتائج.</div>;
  return <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">{items.map(m => <MangaCard key={m.id} manga={m} />)}</div>;
}
