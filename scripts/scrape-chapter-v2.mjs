import * as cheerio from 'cheerio';
import fs from 'fs';

const CHAPTER_URL = process.argv[2] || 'https://mangaleknet.com/manga/absolute-dominion/121/';

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Linux; Android 13; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
  'Accept-Language': 'ar,en-US;q=0.9,en;q=0.8',
  'Referer': 'https://www.google.com/',
};

console.log('⏳ جلب:', CHAPTER_URL);
const res = await fetch(CHAPTER_URL, { headers: HEADERS });
console.log('📡 الحالة:', res.status);
if (!res.ok) { console.error('❌ فشل'); process.exit(1); }

const html = await res.text();
fs.writeFileSync('scripts/chapter-debug.html', html);
console.log('💾 HTML محفوظ بحجم:', html.length);

const $ = cheerio.load(html);

// كل محددات الصور المحتملة
const selectors = [
  'div.reading-content img',
  'div.reading-content img.wp-manga-chapter-img',
  '.reading-content .page-break img',
  'img.wp-manga-chapter-img',
  'div.chapter-images img',
  '.chapter-content img',
  'img[data-src*="chapter"]',
  'img[src*="chapter"]',
  'img[data-src*="manga"]',
];

let images = [];
for (const sel of selectors) {
  const found = $(sel).map((_, el) => {
    const $el = $(el);
    return $el.attr('src') || $el.attr('data-src') || $el.attr('data-lazy-src') || $el.attr('data-original');
  }).get().filter(u => u && u.startsWith('http'));
  if (found.length > images.length) {
    images = found;
    console.log(`✅ وجدت ${found.length} صورة عبر: ${sel}`);
  }
}

// إذا لم نجد شيئاً، نحاول استخراج أي رابط صورة من HTML
if (images.length === 0) {
  console.log('🔍 البحث العام عن روابط صور في HTML...');
  const regex = /https?:\/\/[^"'\s)]+\.(?:jpg|jpeg|png|webp)/gi;
  const found = [...html.matchAll(regex)].map(m => m[0]);
  const unique = [...new Set(found)];
  console.log('🔗 روابط صور موجودة في HTML:', unique.length);
  console.log('أمثلة:', unique.slice(0, 5));
  images = unique.filter(u => !u.includes('logo') && !u.includes('avatar') && !u.includes('icon'));
}

console.log('\n🖼️  عدد الصور النهائي:', images.length);
images.slice(0, 5).forEach((u, i) => console.log(`   ${i+1}. ${u.slice(0, 100)}...`));

fs.writeFileSync('scripts/chapter-images.json', JSON.stringify({ chapterUrl: CHAPTER_URL, imagesCount: images.length, images }, null, 2));
console.log('\n✅ محفوظ في scripts/chapter-images.json');
