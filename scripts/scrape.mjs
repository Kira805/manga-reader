import * as cheerio from 'cheerio';
import fs from 'fs';

const URL_INPUT = process.argv[2];
if (!URL_INPUT) {
  console.error('❌ الاستخدام: node scripts/scrape.mjs https://mangaleknet.com/manga/absolute-dominion/');
  process.exit(1);
}

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Linux; Android 13; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
  'Accept-Language': 'ar,en-US;q=0.9,en;q=0.8',
  'Referer': 'https://www.google.com/',
  'Cache-Control': 'no-cache',
};

console.log('⏳ جلب الصفحة:', URL_INPUT);
const res = await fetch(URL_INPUT, { headers: HEADERS });
console.log('📡 الحالة:', res.status, res.statusText);
if (!res.ok) {
  console.error('❌ فشل. قد يكون الموقع يحظر الـ IP أو يتطلب JavaScript.');
  process.exit(1);
}

const html = await res.text();
console.log('✅ تم تحميل HTML بحجم:', html.length, 'حرف');
fs.writeFileSync('scripts/page.html', html);

const $ = cheerio.load(html);

const title =
  $('h1.entry-title').text().trim() ||
  $('h1').first().text().trim() ||
  $('meta[property="og:title"]').attr('content') || '';

const cover =
  $('div.summary_image img').attr('src') ||
  $('img.wp-post-image').attr('src') ||
  $('meta[property="og:image"]').attr('content') || '';

const description =
  $('div.description-summary').text().trim() ||
  $('.summary_content .description-summary').text().trim() ||
  $('meta[property="og:description"]').attr('content') || '';

const genres = $('div.genres-content a').map((_, a) => $(a).text().trim()).get();

const chapters = [];
$('li.wp-manga-chapter a, .eplister li a, .chapter-list a').each((_, a) => {
  const href = $(a).attr('href');
  const text = $(a).text().trim();
  if (href) {
    const numMatch = text.match(/([0-9]+(\.[0-9]+)?)/);
    chapters.push({
      number: numMatch ? parseFloat(numMatch[1]) : chapters.length + 1,
      title: text,
      url: href,
    });
  }
});
chapters.sort((a, b) => b.number - a.number);

console.log('\n📘 العنوان:', title);
console.log('🖼️  الغلاف:', cover);
console.log('📝 الوصف:', description.slice(0, 100), '...');
console.log('🏷️  التصنيفات:', genres.join(', '));
console.log('📚 عدد الفصول:', chapters.length);
console.log('🔝 أحدث 3 فصول:', chapters.slice(0, 3));

fs.writeFileSync('scripts/scraped.json', JSON.stringify({
  title, cover, description, genres,
  chaptersCount: chapters.length,
  chapters: chapters.slice(0, 10),
  allChapters: chapters,
}, null, 2));

console.log('\n✅ تم حفظ البيانات في: scripts/scraped.json');
