import { promises as fs } from 'fs';
import path from 'path';
import type { ChapterDetail, Genre, Manga, MangaDetail } from '@/types';

const DATA_PATH = path.join(process.cwd(), 'data', 'manga.json');

async function loadAll(): Promise<any[]> {
  const raw = await fs.readFile(DATA_PATH, 'utf-8');
  return JSON.parse(raw).manga;
}

function toManga(raw: any): Manga {
  const sorted = [...raw.chapters].sort((a: any, b: any) => a.number - b.number);
  const latest = sorted[sorted.length - 1];
  return {
    ...raw,
    chaptersCount: sorted.length,
    latestChapter: latest
      ? { number: latest.number, title: latest.title, publishedAt: latest.publishedAt }
      : undefined,
    createdAt: raw.createdAt ?? sorted[0]?.publishedAt ?? '',
    updatedAt: raw.updatedAt ?? latest?.publishedAt ?? '',
  };
}

export interface ListOptions {
  search?: string;
  type?: string;
  genre?: string;
  status?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const repo = {
  async listManga(opts: ListOptions = {}): Promise<Paginated<Manga>> {
    const all = (await loadAll()).map(toManga);
    let items = all;
    const { search, type, genre, status, sort = 'latest', page = 1, limit = 24 } = opts;
    if (search) {
      const q = search.trim().toLocaleLowerCase('ar');
      items = items.filter((m) => {
        const haystacks = [
          m.title,
          ...(m.alternativeTitles ?? []),
          ...m.genres.flatMap((genre) => [genre.name, genre.slug]),
        ];
        return haystacks.some((value) => value.toLocaleLowerCase('ar').includes(q));
      });
    }
    if (type) items = items.filter((m) => m.type === type);
    if (status) items = items.filter((m) => m.status === status);
    if (genre) items = items.filter((m) => m.genres.some((g: any) => g.slug === genre));
    items = [...items].sort((a, b) => {
      if (sort === 'popular') return (b.rating ?? 0) - (a.rating ?? 0);
      if (sort === 'title') return a.title.localeCompare(b.title, 'ar');
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    return {
      items: items.slice((page - 1) * limit, page * limit),
      total, page, limit, totalPages,
    };
  },

  async getMangaBySlug(slug: string): Promise<MangaDetail | null> {
    const raw = (await loadAll()).find((m) => m.slug === slug);
    if (!raw) return null;
    const base = toManga(raw);
    const chapters = [...raw.chapters].sort((a: any, b: any) => b.number - a.number);
    return { ...base, chapters };
  },

  async getChapter(slug: string, num: number): Promise<ChapterDetail | null> {
    const detail = await this.getMangaBySlug(slug);
    if (!detail) return null;
    const ch: any = detail.chapters.find((c) => c.number === num);
    if (!ch) return null;
    const nums = detail.chapters.map((c) => c.number).sort((a, b) => a - b);
    const idx = nums.indexOf(num);

    // استخدام الصور الحقيقية إن وجدت، وإلا picsum
    const pages: string[] = Array.isArray(ch.pages) && ch.pages.length > 0
      ? ch.pages
      : Array.from({ length: ch.pageCount || 5 }, (_, i) =>
          `https://picsum.photos/seed/${slug}-${num}-${i + 1}/800/1200`
        );

    return {
      ...ch,
      mangaId: detail.id,
      mangaSlug: detail.slug,
      mangaTitle: detail.title,
      pages,
      prevChapter: idx > 0 ? nums[idx - 1] : undefined,
      nextChapter: idx < nums.length - 1 ? nums[idx + 1] : undefined,
    };
  },

  async getAllGenres(): Promise<Genre[]> {
    const all = await loadAll();
    const map = new Map<string, Genre>();
    all.forEach((m: any) => m.genres.forEach((g: Genre) => map.set(g.slug, g)));
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  },

  async getAllSlugs(): Promise<string[]> {
    return (await loadAll()).map((m: any) => m.slug);
  },

  async getStats(): Promise<{
    totalManga: number;
    totalChapters: number;
    totalPages: number;
    lastUpdatedAt: string | null;
  }> {
    const all = await loadAll();
    let totalChapters = 0;
    let totalPages = 0;
    let lastUpdatedAt: string | null = null;

    for (const manga of all) {
      const chapters = Array.isArray(manga.chapters) ? manga.chapters : [];
      totalChapters += chapters.length;
      for (const chapter of chapters) {
        totalPages += Array.isArray(chapter.pages) && chapter.pages.length > 0
          ? chapter.pages.length
          : Number(chapter.pageCount) || 0;
        const publishedAt = chapter.publishedAt || manga.updatedAt;
        if (publishedAt && (!lastUpdatedAt || new Date(publishedAt) > new Date(lastUpdatedAt))) {
          lastUpdatedAt = publishedAt;
        }
      }
      if (manga.updatedAt && (!lastUpdatedAt || new Date(manga.updatedAt) > new Date(lastUpdatedAt))) {
        lastUpdatedAt = manga.updatedAt;
      }
    }

    return { totalManga: all.length, totalChapters, totalPages, lastUpdatedAt };
  },
};

export const TYPE_LABELS: Record<string, string> = {
  manga: 'مانجا', manhwa: 'مانهوا', manhua: 'مانهوا صينية',
};
export const STATUS_LABELS: Record<string, string> = {
  ongoing: 'مستمر', completed: 'مكتمل', hiatus: 'متوقف',
};
