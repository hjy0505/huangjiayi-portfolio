import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');

function cssBlock(selector) {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = css.match(new RegExp(`${escapedSelector}\\s*{([^}]*)}`));
  assert.ok(match, `missing ${selector} CSS block`);
  return match[1];
}

function assertDeclaration(block, property, value) {
  assert.match(block, new RegExp(`${property}\\s*:\\s*${value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*(?:;|$)`));
}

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
  const reveal = cssBlock('.reveal');
  assertDeclaration(reveal, 'opacity', '1');
  assertDeclaration(reveal, 'transform', 'none');

  const motionReadyReveal = cssBlock('.motion-ready .reveal');
  assertDeclaration(motionReadyReveal, 'opacity', '0');
  assertDeclaration(motionReadyReveal, 'transform', 'translateY(24px)');
  assert.match(motionReadyReveal, /transition\s*:/);

  const visibleReveal = cssBlock('.motion-ready .reveal.is-visible');
  assertDeclaration(visibleReveal, 'opacity', '1');
  assertDeclaration(visibleReveal, 'transform', 'translateY(0)');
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

test('stylesheet includes editorial case study layout contracts', () => {
  for (const selector of [
    '.marquee-card-index',
    '.marquee-card-title',
    '.project-card-index',
    '.project-card-meta',
    '.project-card-count',
    '.case-hero',
    '.case-info-bar',
    '.case-section',
    '.case-gallery-grid',
    '.case-gallery-item',
    '.next-project-button',
  ]) {
    assert.match(css, new RegExp(selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `missing ${selector}`);
  }

  assert.match(css, /@media \(max-width: 900px\)/);
  assert.match(css, /@media \(max-width: 560px\)/);
});

test('app bootstrap logs portfolio load message', () => {
  assert.match(app, /console\.log\(`Loaded \$\{projects\.length} projects, \$\{categories\.length} categories, \$\{skills\.length} skills, and \$\{Object\.keys\(documents\)\.length} documents\.`\);/);
});

test('app wires Task 4 project detail and lightbox behavior', () => {
  for (const selector of [
    'projectDialog',
    'projectDetail',
    'closeDialog',
    'lightbox',
    'lightboxImage',
    'closeLightbox',
    'lightboxPrev',
    'lightboxNext',
  ]) {
    assert.match(app, new RegExp(`${selector}: document\\.querySelector`), `missing ${selector} selector`);
  }

  for (const functionName of ['renderProjectDetail', 'openLightbox', 'bindDialogEvents']) {
    assert.match(app, new RegExp(`function ${functionName}\\(`), `missing ${functionName}`);
  }

  assert.match(app, /showModal\(\)/);
  assert.doesNotMatch(app, /portfolio:open-project/);
});

test('app renders editorial portfolio cards and case study detail sections', () => {
  for (const functionName of [
    'getCategoryLabel',
    'getFeaturedProjects',
    'getNextProject',
    'renderInfoBar',
    'renderCaseStudySections',
    'renderGalleryGrid',
  ]) {
    assert.match(app, new RegExp(`function ${functionName}\\(`), `missing ${functionName}`);
  }

  for (const className of [
    'project-card-index',
    'project-card-meta',
    'project-card-count',
    'case-hero',
    'case-info-bar',
    'case-section',
    'case-gallery-grid',
    'case-gallery-item',
    'next-project-button',
  ]) {
    assert.match(app, new RegExp(className), `app should render ${className}`);
  }
});

test('lightbox can open any image from the gallery grid', () => {
  assert.match(app, /function openLightbox\(imageIndex = portfolioState\.activeImageIndex\)/);
  assert.match(app, /portfolioState\.activeImageIndex = imageIndex/);
  assert.match(app, /galleryButton\.addEventListener\('click', \(\) => openLightbox\(imageIndex\)\)/);
});

test('app initializes reveal motion without hiding no-JS content', () => {
  assert.match(app, /function bindMotion\(\)/);
  assert.match(app, /IntersectionObserver/);
  assert.match(app, /document\.body\.classList\.add\('motion-ready'\)/);
  assert.match(app, /document\.querySelectorAll\('\.reveal'\)/);
  assert.match(app, /classList\.add\('is-visible'\)/);
  assert.match(app, /bindMotion\(\);/);
});

test('asset placeholder files exist', async () => {
  await access(new URL('../public/assets/documents/.gitkeep', import.meta.url));
  await access(new URL('../public/assets/projects/.gitkeep', import.meta.url));
});

test('index has SEO-critical metadata', () => {
  assert.match(html, /<title>黄佳怡 \| 品牌视觉设计作品集<\/title>/);
  assert.match(html, /name="description"/);
  assert.match(html, /lang="zh-CN"/);
});

test('document links open PDFs online instead of downloading', () => {
  assert.doesNotMatch(app, /link\.download/);
  assert.match(app, /link\.target = '_blank'/);
  assert.match(app, /link\.rel = 'noopener noreferrer'/);
});
