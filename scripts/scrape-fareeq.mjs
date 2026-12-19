import * as cheerio from 'cheerio';
import fs from 'fs';

const SLUG = process.argv[2] || 'martial-peak';
const MAX_CHAPTERS = parseInt(process.argv[3] || '5'); // عدد الفصول للجلب (افتراضي: 5)
const SERIES_URL = `https://fareeqx.com/series/${SLUG}`;

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
  'Accept-Language': 'ar,en;q=0.9',
};

async function fetchHtml(url) {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

async function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

console.log('⏳ جلب صفحة العمل:', SERIES_URL);
const seriesHtml = await fetchHtml(SERIES_URL);
const $ = cheerio.load(seriesHtml);

// استخراج بيانات العمل
const title = $('h1').first().text().trim() || $('meta[property="og:title"]').attr('content') || SLUG;
const cover = $('meta[property="og:image"]').attr('content') || $('img.wp-post-image').attr('src') || '';
const description = $('meta[property="og:description"]').attr('content') || $('meta[name="description"]').attr('content') || '';

// استخراج قائمة الفصول: روابط من الشكل /series/{slug}/{id}
const chapterLinks = [];
const seen = new Set();
$(`a[href*="/series/${SLUG}/"]`).each((_, el) => {
  const href = $(el).attr('href');
  const match = href && href.match(new RegExp(`/series/${SLUG}/(\\d+)$`));
  if (match && !seen.has(match[1])) {
    seen.add(match[1]);
    chapterLinks.push({ id: match[1], url: href, text: $(el).text().trim() });
  }
});

console.log('📖 العنوان:', title);
console.log('🖼️  الغلاف:', cover);
console.log('📚 عدد الفصول:', chapterLinks.length);

if (chapterLinks.length === 0) {
  console.error('❌ لم أجد فصولاً. تحقق من بنية الصفحة.');
  process.exit(1);
}

// رتّب الفصول تنازلياً (الأحدث أولاً)
chapterLinks.sort((a, b) => parseInt(b.id) - parseInt(a.id));

console.log(`\n🎯 سأجلب أول ${MAX_CHAPTERS} فصول (الأحدث)`);

const chapters = [];
for (let i = 0; i < Math.min(MAX_CHAPTERS, chapterLinks.length); i++) {
  const ch = chapterLinks[i];
  console.log(`\n⏳ (${i+1}/${MAX_CHAPTERS}) جلب الفصل ${ch.id}...`);
  try {
    const chHtml = await fetchHtml(ch.url);
    const $c = cheerio.load(chHtml);

    // استخراج كل روابط الصور الفريدة
    const images = new Set();
    $c('img').each((_, img) => {
      const src = $c(img).attr('data-src') || $c(img).attr('src') || '';
      if (src.includes('cdn.fareeqx.com/uploads/') && /\.(jpg|jpeg|png|webp)$/i.test(src)) {
        images.add(src);
      }
    });

    const pages = [...images].sort((a, b) => {
      const numA = parseInt(a.match(/\.(\d+)\.\w+$/)?.[1] || '0');
      const numB = parseInt(b.match(/\.(\d+)\.\w+$/)?.[1] || '0');
      return numA - numB;
    });

    console.log(`   ✅ ${pages.length} صورة`);

    chapters.push({
      id: ch.id,
      number: parseInt(ch.id),
      title: ch.text || `الفصل ${ch.id}`,
      publishedAt: new Date().toISOString().split('T')[0],
      pageCount: pages.length,
      pages,
    });

    await sleep(1000); // تأخير لتجنب الضغط على الخادم
  } catch (e) {
    console.error(`   ❌ فشل جلب الفصل ${ch.id}:`, e.message);
  }
}

// جلب التصنيفات
const genres = [];
$('a[href*="/genre/"]').each((_, el) => {
  const name = $(el).text().trim();
  const slug = $(el).attr('href')?.split('/').filter(Boolean).pop() || '';
  if (name && slug && !genres.find(g => g.slug === slug)) {
    genres.push({ id: slug, name, slug });
  }
});

// بناء العمل
const newManga = {
  id: SLUG,
  slug: SLUG,
  title,
  alternativeTitles: [],
  cover,
  description,
  type: 'manhua',
  status: 'ongoing',
  genres: genres.length ? genres : [{ id: 'action', name: 'أكشن', slug: 'action' }],
  author: undefined,
  rating: 9.0,
  chapters,
};

// تحميل manga.json الحالي ودمج الجديد
const DATA_PATH = 'data/manga.json';
let existing = { manga: [] };
if (fs.existsSync(DATA_PATH)) {
  existing = JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));
}

const idx = existing.manga.findIndex(m => m.slug === SLUG);
if (idx >= 0) existing.manga[idx] = newManga;
else existing.manga.push(newManga);

fs.writeFileSync(DATA_PATH, JSON.stringify(existing, null, 2));

console.log('\n✅ تم الحفظ في data/manga.json');
console.log(`📊 النتيجة: ${newManga.title} - ${chapters.length} فصول`);
