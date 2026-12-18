export type MangaType = 'manga' | 'manhwa' | 'manhua';
export type MangaStatus = 'ongoing' | 'completed' | 'hiatus';
export interface Genre { id: string; name: string; slug: string; }
export interface Chapter { id: string; number: number; title?: string; publishedAt: string; pageCount: number; }
export interface Manga { id: string; slug: string; title: string; alternativeTitles?: string[]; cover: string; description: string; type: MangaType; status: MangaStatus; genres: Genre[]; author?: string; artist?: string; year?: number; rating?: number; chaptersCount: number; latestChapter?: { number: number; title?: string; publishedAt: string }; createdAt: string; updatedAt: string; }
export interface MangaDetail extends Manga { chapters: Chapter[]; }
export interface ChapterDetail extends Chapter { mangaId: string; mangaSlug: string; mangaTitle: string; pages: string[]; prevChapter?: number; nextChapter?: number; }
