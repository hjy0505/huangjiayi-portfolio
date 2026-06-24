import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');

test('index includes Chinese metadata and title', () => {
  assert.match(html, /<html lang="zh-CN">/);
  assert.match(
    html,
    /<meta name="description" content="黄佳怡品牌视觉设计与视觉设计实习作品集">/,
  );
  assert.match(html, /<title>黄佳怡 \| 品牌视觉设计作品集<\/title>/);
});

test('index includes header brand and navigation links', () => {
  assert.match(html, /class="site-header"/);
  assert.match(html, /<a class="brand" href="#home">/);
  for (const target of ['works', 'about', 'downloads']) {
    assert.match(html, new RegExp(`<a href="#${target}">`), `missing #${target} nav link`);
  }
});

test('index contains required portfolio landmarks', () => {
  for (const id of ['home', 'works', 'about', 'downloads']) {
    assert.match(html, new RegExp(`id="${id}"`), `missing #${id}`);
  }
});

test('index includes dynamic render targets', () => {
  for (const id of ['hero-marquee', 'project-grid', 'category-filters', 'skill-tags', 'download-links']) {
    assert.match(html, new RegExp(`id="${id}"`), `missing #${id}`);
  }
});

test('index includes project dialog and lightbox shells', () => {
  assert.match(html, /<dialog id="project-dialog"[^>]*aria-label="项目详情"/);
  assert.match(html, /<dialog id="lightbox"/);
  assert.match(html, /id="project-grid"/);
  assert.match(html, /id="category-filters"/);
});

test('project dialog includes accessible internals', () => {
  assert.match(html, /<dialog id="project-dialog"[^>]*aria-label="项目详情"/);
  assert.match(html, /class="[^"]*\bclose-dialog\b[^"]*"/);
  assert.match(html, /aria-label="关闭项目详情"/);
  assert.match(html, /<article id="project-detail" class="project-detail"><\/article>/);
});

test('lightbox includes controls and accessible labels', () => {
  assert.match(html, /class="[^"]*\bclose-lightbox\b[^"]*"/);
  assert.match(html, /aria-label="关闭图片预览"/);
  assert.match(html, /class="[^"]*\blightbox-prev\b[^"]*"/);
  assert.match(html, /aria-label="上一张图片"/);
  assert.match(html, /id="lightbox-image"/);
  assert.match(html, /class="[^"]*\blightbox-next\b[^"]*"/);
  assert.match(html, /aria-label="下一张图片"/);
});

test('index loads stylesheet and module script', () => {
  assert.match(html, /href="src\/styles\.css"/);
  assert.match(html, /type="module" src="src\/app\.js"/);
});

test('reveal styles keep scaffold visible until motion is initialized', () => {
  assert.match(css, /\.reveal\s*{\s*opacity:\s*1;\s*transform:\s*none;/);
  assert.match(css, /\.motion-ready\s+\.reveal\s*{\s*opacity:\s*0;/);
  assert.match(css, /\.motion-ready\s+\.reveal\.is-visible\s*{\s*opacity:\s*1;/);
});

test('stylesheet includes responsive and reduced motion contracts', () => {
  assert.match(css, /@media \(max-width: 760px\)/);
  assert.match(css, /@media \(max-width: 760px\)\s*{[\s\S]*?\.site-header\s*{[\s\S]*?flex-direction:\s*column;/);
  assert.match(css, /@media \(max-width: 760px\)\s*{[\s\S]*?\.hero\s*{[\s\S]*?grid-template-columns:\s*1fr;/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)\s*{[\s\S]*?scroll-behavior:\s*auto;/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)\s*{[\s\S]*?animation-duration:\s*1ms !important;/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)\s*{[\s\S]*?transition-duration:\s*1ms !important;/);
});

test('app bootstrap logs portfolio load message', () => {
  assert.equal(app.trim(), "console.log('Huang Jiayi portfolio app loaded');");
});

test('asset placeholder files exist', async () => {
  await access(new URL('../public/assets/documents/.gitkeep', import.meta.url));
  await access(new URL('../public/assets/projects/.gitkeep', import.meta.url));
});
