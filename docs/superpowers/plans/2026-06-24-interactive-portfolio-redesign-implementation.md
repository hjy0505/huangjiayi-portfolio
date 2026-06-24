# Interactive Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a deployable static portfolio website for Huang Jiayi with interactive sections, motion, project filtering, project detail exploration, image viewing, and resume/portfolio download links.

**Architecture:** The site will be a dependency-free static app using semantic HTML, modular CSS, and vanilla JavaScript modules. Portfolio content lives in structured data so projects can be edited without rewriting interaction code, while UI modules handle filtering, project dialogs, tabs, gallery navigation, lightbox behavior, and scroll motion.

**Tech Stack:** HTML, CSS, vanilla JavaScript ES modules, Node.js built-in test runner, Netlify static deployment.

---

## File Structure

- Create: `index.html`
  - Main document, semantic page sections, template containers, dialog shells, download links.
- Create: `src/styles.css`
  - Full visual system, responsive layout, transitions, reduced-motion rules, component styling.
- Create: `src/data/projects.js`
  - Structured portfolio project data, categories, document links.
- Create: `src/app.js`
  - App bootstrap, render functions, interaction handlers, motion observer.
- Create: `tests/projects.test.mjs`
  - Data integrity tests for projects, categories, image paths, highlights, and download document paths.
- Create: `tests/static.test.mjs`
  - Static HTML/CSS/JS contract tests for required containers and accessibility-critical attributes.
- Create: `public/assets/documents/.gitkeep`
  - Keeps the documents directory in git before optimized files are copied.
- Create: `public/assets/projects/.gitkeep`
  - Keeps the projects directory in git before optimized project assets are copied.
- Modify: `.gitignore`
  - Keep ignoring root raw assets while allowing optimized assets under `public/assets/`.

## Task 1: Static Project Scaffold and Contract Tests

**Files:**
- Create: `index.html`
- Create: `src/styles.css`
- Create: `src/app.js`
- Create: `tests/static.test.mjs`
- Create: `public/assets/documents/.gitkeep`
- Create: `public/assets/projects/.gitkeep`

- [ ] **Step 1: Write the failing static contract test**

Create `tests/static.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');

test('index contains required portfolio landmarks', () => {
  for (const id of ['home', 'works', 'about', 'downloads']) {
    assert.match(html, new RegExp(`id="${id}"`), `missing #${id}`);
  }
});

test('index includes project dialog and lightbox shells', () => {
  assert.match(html, /<dialog id="project-dialog"/);
  assert.match(html, /<dialog id="lightbox"/);
  assert.match(html, /id="project-grid"/);
  assert.match(html, /id="category-filters"/);
});

test('index loads stylesheet and module script', () => {
  assert.match(html, /href="src\/styles\.css"/);
  assert.match(html, /type="module" src="src\/app\.js"/);
});
```

- [ ] **Step 2: Run the test and verify it fails**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --test tests/static.test.mjs
```

Expected: the command fails because `index.html` does not exist yet.

- [ ] **Step 3: Create the minimal static scaffold**

Create `index.html`:

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="黄佳怡品牌视觉设计与视觉设计实习作品集">
    <title>黄佳怡 | 品牌视觉设计作品集</title>
    <link rel="stylesheet" href="src/styles.css">
  </head>
  <body>
    <header class="site-header" aria-label="主导航">
      <a class="brand" href="#home">Huang Jiayi</a>
      <nav class="nav-links" aria-label="页面导航">
        <a href="#works">Works</a>
        <a href="#about">About</a>
        <a href="#downloads">Resume</a>
      </nav>
    </header>

    <main>
      <section id="home" class="hero section reveal">
        <div class="hero-copy">
          <p class="eyebrow">Brand Visual Design Portfolio</p>
          <h1>黄佳怡</h1>
          <p class="lead">面向品牌视觉设计与视觉设计实习岗位的互动动态作品集。</p>
          <div class="hero-actions">
            <a class="button primary" href="#works">查看精选项目</a>
            <a class="button secondary" href="#downloads">下载作品集</a>
          </div>
        </div>
        <div id="hero-marquee" class="hero-marquee" aria-label="精选作品封面"></div>
      </section>

      <section id="works" class="section works reveal" aria-labelledby="works-title">
        <div class="section-heading">
          <p class="eyebrow">Selected Works</p>
          <h2 id="works-title">作品分类</h2>
        </div>
        <div id="category-filters" class="filter-row" aria-label="作品分类筛选"></div>
        <div id="project-grid" class="project-grid" aria-live="polite"></div>
      </section>

      <section id="about" class="section about reveal" aria-labelledby="about-title">
        <div class="section-heading">
          <p class="eyebrow">About</p>
          <h2 id="about-title">关于我</h2>
        </div>
        <p>我关注品牌视觉、包装、海报版式和 AI 辅助视觉实践，希望用清晰的视觉系统解决商业表达问题。</p>
        <div id="skill-tags" class="skill-tags" aria-label="技能标签"></div>
      </section>

      <section id="downloads" class="section downloads reveal" aria-labelledby="downloads-title">
        <div class="section-heading">
          <p class="eyebrow">Documents</p>
          <h2 id="downloads-title">作品集与简历</h2>
        </div>
        <div id="download-links" class="download-links"></div>
      </section>
    </main>

    <dialog id="project-dialog" class="project-dialog" aria-labelledby="dialog-title">
      <button class="icon-button close-dialog" type="button" aria-label="关闭项目详情">×</button>
      <article id="project-detail" class="project-detail"></article>
    </dialog>

    <dialog id="lightbox" class="lightbox" aria-label="图片预览">
      <button class="icon-button close-lightbox" type="button" aria-label="关闭图片预览">×</button>
      <button class="icon-button lightbox-prev" type="button" aria-label="上一张图片">‹</button>
      <img id="lightbox-image" alt="">
      <button class="icon-button lightbox-next" type="button" aria-label="下一张图片">›</button>
    </dialog>

    <script type="module" src="src/app.js"></script>
  </body>
</html>
```

Create `src/styles.css`:

```css
:root {
  color: #1b1a17;
  background: #f7f3ec;
  font-family: Inter, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif;
  scroll-behavior: smooth;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: #f7f3ec;
}

a {
  color: inherit;
}

button {
  font: inherit;
}

.site-header {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  justify-content: space-between;
  gap: 24px;
  padding: 18px clamp(20px, 4vw, 56px);
  background: rgb(247 243 236 / 0.86);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid #e2d8ca;
}

.brand,
.nav-links a {
  text-decoration: none;
}

.brand {
  font-weight: 760;
}

.nav-links {
  display: flex;
  gap: 18px;
}

.section {
  padding: clamp(56px, 8vw, 104px) clamp(20px, 5vw, 72px);
}

.hero {
  min-height: calc(100vh - 64px);
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(320px, 1.1fr);
  align-items: center;
  gap: clamp(28px, 5vw, 72px);
}

.eyebrow {
  margin: 0 0 12px;
  color: #7b6048;
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0;
}

h1,
h2,
h3,
p {
  letter-spacing: 0;
}

h1 {
  margin: 0;
  font-size: clamp(4rem, 12vw, 9rem);
  line-height: 0.9;
}

h2 {
  margin: 0;
  font-size: clamp(2rem, 5vw, 4rem);
}

.lead {
  max-width: 34rem;
  color: #5e564d;
  line-height: 1.8;
}

.button,
.filter-button {
  min-height: 44px;
  border-radius: 999px;
  border: 1px solid #1b1a17;
  padding: 0 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  cursor: pointer;
  transition: transform 180ms ease, background 180ms ease, color 180ms ease;
}

.button:hover,
.filter-button:hover,
.project-card:hover {
  transform: translateY(-2px);
}

.primary,
.filter-button.is-active {
  background: #1b1a17;
  color: #fffaf2;
}

.secondary {
  background: transparent;
}

.hero-actions,
.filter-row,
.skill-tags,
.download-links {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.hero-marquee {
  min-height: 420px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.marquee-card,
.project-card {
  overflow: hidden;
  border-radius: 8px;
  background: #e9ded0;
  border: 1px solid #ded4c7;
}

.marquee-card img,
.project-card img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 18px;
  margin-top: 28px;
}

.project-card {
  min-height: 320px;
  cursor: pointer;
  transition: transform 180ms ease, opacity 240ms ease;
}

.project-card figure {
  margin: 0;
  height: 100%;
  display: grid;
  grid-template-rows: 1fr auto;
}

.project-card figcaption {
  padding: 14px;
  background: #fffaf2;
}

.project-dialog,
.lightbox {
  width: min(1120px, calc(100vw - 32px));
  border: 0;
  border-radius: 8px;
  padding: 0;
  background: #fffaf2;
}

.project-dialog::backdrop,
.lightbox::backdrop {
  background: rgb(22 19 15 / 0.62);
}

.icon-button {
  min-width: 44px;
  min-height: 44px;
  border: 1px solid #cfc5b8;
  border-radius: 999px;
  background: #fffaf2;
  cursor: pointer;
}

.reveal {
  opacity: 0;
  transform: translateY(24px);
  transition: opacity 500ms ease, transform 500ms ease;
}

.reveal.is-visible {
  opacity: 1;
  transform: translateY(0);
}

@media (max-width: 760px) {
  .site-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .hero {
    min-height: auto;
    grid-template-columns: 1fr;
  }

  .hero-marquee {
    min-height: 320px;
  }
}

@media (prefers-reduced-motion: reduce) {
  :root {
    scroll-behavior: auto;
  }

  *,
  *::before,
  *::after {
    animation-duration: 1ms !important;
    transition-duration: 1ms !important;
  }
}
```

Create `src/app.js`:

```js
console.log('Huang Jiayi portfolio app loaded');
```

Create the directory keep files:

```text
public/assets/documents/.gitkeep
public/assets/projects/.gitkeep
```

- [ ] **Step 4: Run the test and verify it passes**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --test tests/static.test.mjs
```

Expected: PASS with 3 passing tests.

- [ ] **Step 5: Commit**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' add index.html src/styles.css src/app.js tests/static.test.mjs public/assets/documents/.gitkeep public/assets/projects/.gitkeep
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' commit -m 'feat: scaffold static portfolio site'
```

Expected: commit succeeds.

## Task 2: Portfolio Data Model

**Files:**
- Create: `src/data/projects.js`
- Create: `tests/projects.test.mjs`
- Modify: `src/app.js`

- [ ] **Step 1: Write the failing project data test**

Create `tests/projects.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { categories, documents, projects, skills } from '../src/data/projects.js';

test('categories include all required portfolio sections', () => {
  assert.deepEqual(categories.map((category) => category.id), [
    'all',
    'brand',
    'poster',
    'ai',
    'h5',
    'drawing',
  ]);
});

test('documents expose portfolio and resume links', () => {
  assert.equal(documents.portfolio.label, '作品集 PDF');
  assert.match(documents.portfolio.href, /^public\/assets\/documents\/.+\.pdf$/);
  assert.equal(documents.resume.label, '简历 PDF');
  assert.match(documents.resume.href, /^public\/assets\/documents\/.+\.pdf$/);
});

test('projects have complete interactive detail data', () => {
  assert.ok(projects.length >= 6);

  for (const project of projects) {
    assert.ok(project.id);
    assert.ok(project.title);
    assert.ok(project.category);
    assert.ok(project.summary);
    assert.ok(project.cover);
    assert.ok(project.gallery.length >= 2, `${project.id} needs gallery images`);
    assert.ok(project.tabs.overview.length > 0);
    assert.ok(project.tabs.process.length > 0);
    assert.ok(project.tabs.outcome.length > 0);
    assert.ok(project.highlights.length >= 1);
  }
});

test('skills link to existing category ids', () => {
  const categoryIds = new Set(categories.map((category) => category.id));
  for (const skill of skills) {
    assert.ok(categoryIds.has(skill.category), `${skill.label} has invalid category`);
  }
});
```

- [ ] **Step 2: Run the test and verify it fails**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --test tests/projects.test.mjs
```

Expected: FAIL because `src/data/projects.js` does not exist.

- [ ] **Step 3: Create the project data file**

Create `src/data/projects.js`:

```js
export const categories = [
  { id: 'all', label: '全部作品' },
  { id: 'brand', label: '品牌视觉与包装' },
  { id: 'poster', label: '海报视觉' },
  { id: 'ai', label: 'AI 辅助视觉' },
  { id: 'h5', label: 'H5 / 活动视觉' },
  { id: 'drawing', label: '手绘与课程作业' },
];

export const documents = {
  portfolio: {
    label: '作品集 PDF',
    href: 'public/assets/documents/portfolio.pdf',
    description: '下载完整作品集 PDF',
  },
  resume: {
    label: '简历 PDF',
    href: 'public/assets/documents/resume.pdf',
    description: '下载品牌视觉设计实习简历',
  },
};

export const skills = [
  { label: '品牌视觉', category: 'brand' },
  { label: '包装设计', category: 'brand' },
  { label: '海报版式', category: 'poster' },
  { label: 'AI 辅助视觉', category: 'ai' },
  { label: '活动视觉', category: 'h5' },
  { label: '手绘基础', category: 'drawing' },
];

export const projects = [
  {
    id: 'fanzai-coffee',
    title: '饭仔咖啡品牌视觉',
    category: 'brand',
    tags: ['品牌视觉', '包装延展', '商业视觉'],
    summary: '围绕咖啡品牌的识别、包装和传播触点建立温暖且有记忆点的视觉系统。',
    role: '品牌视觉设计',
    year: '2026',
    cover: 'public/assets/projects/fanzai-coffee/cover.png',
    gallery: [
      'public/assets/projects/fanzai-coffee/01.png',
      'public/assets/projects/fanzai-coffee/02.png',
      'public/assets/projects/fanzai-coffee/03.png',
    ],
    tabs: {
      overview: ['定义品牌调性，建立能用于包装、海报和社媒传播的视觉语言。'],
      process: ['从品牌关键词、色彩关系、字体层级和包装场景推导视觉系统。'],
      outcome: ['形成品牌主视觉、包装画面和系列传播图，适合作为首页重点项目。'],
    },
    highlights: [
      { label: '配色', body: '使用温暖色调增强咖啡品牌的亲和力。' },
      { label: '延展', body: '视觉元素可延展到包装、贴纸和海报。' },
    ],
  },
  {
    id: 'qingyun',
    title: '轻云品牌包装视觉',
    category: 'brand',
    tags: ['包装', '视觉系统', '清爽调性'],
    summary: '以轻盈、清爽的品牌气质组织包装视觉和系列画面。',
    role: '视觉设计',
    year: '2026',
    cover: 'public/assets/projects/qingyun/cover.png',
    gallery: [
      'public/assets/projects/qingyun/01.png',
      'public/assets/projects/qingyun/02.png',
      'public/assets/projects/qingyun/03.png',
    ],
    tabs: {
      overview: ['项目强调轻盈、自然和干净的视觉印象。'],
      process: ['通过色块、留白和产品画面建立统一包装识别。'],
      outcome: ['输出系列包装视觉和可用于网页展示的关键图。'],
    },
    highlights: [
      { label: '留白', body: '通过留白提升包装呼吸感。' },
    ],
  },
  {
    id: 'three-squirrels',
    title: '三只松鼠商业视觉练习',
    category: 'brand',
    tags: ['商业品牌', '包装', '促销视觉'],
    summary: '基于成熟品牌语境进行商业化视觉练习，强化版式和传播效率。',
    role: '视觉设计练习',
    year: '2026',
    cover: 'public/assets/projects/three-squirrels/cover.png',
    gallery: [
      'public/assets/projects/three-squirrels/01.png',
      'public/assets/projects/three-squirrels/02.png',
    ],
    tabs: {
      overview: ['围绕商业品牌的识别资产进行促销和包装视觉表达。'],
      process: ['分析品牌既有调性，重组图文层级和画面节奏。'],
      outcome: ['形成多张商业视觉页面，展示对成熟品牌的适配能力。'],
    },
    highlights: [
      { label: '商业性', body: '强调信息层级和购买场景中的识别效率。' },
    ],
  },
  {
    id: 'poster-series',
    title: '海报视觉设计系列',
    category: 'poster',
    tags: ['海报', '版式', '视觉表现'],
    summary: '展示商业海报、护肤品海报、美妆海报等版式与视觉表现能力。',
    role: '海报视觉设计',
    year: '2026',
    cover: 'public/assets/projects/poster-series/cover.png',
    gallery: [
      'public/assets/projects/poster-series/01.png',
      'public/assets/projects/poster-series/02.png',
      'public/assets/projects/poster-series/03.png',
    ],
    tabs: {
      overview: ['通过不同主题海报展示画面组织、色彩和视觉冲击力。'],
      process: ['根据产品属性确定主视觉、文字层级和视觉焦点。'],
      outcome: ['形成适合快速浏览的海报作品墙和详情轮播。'],
    },
    highlights: [
      { label: '版式', body: '通过主标题、产品和辅助信息建立清晰阅读路径。' },
    ],
  },
  {
    id: 'ai-visual-practice',
    title: 'AI 辅助视觉设计实践',
    category: 'ai',
    tags: ['AI', '视觉生成', '设计实践'],
    summary: '展示 AI 辅助视觉从生成、筛选到设计整合的实践能力。',
    role: 'AI 辅助视觉设计',
    year: '2026',
    cover: 'public/assets/projects/ai-visual-practice/cover.png',
    gallery: [
      'public/assets/projects/ai-visual-practice/01.png',
      'public/assets/projects/ai-visual-practice/02.png',
    ],
    tabs: {
      overview: ['将 AI 作为视觉探索工具，而不是替代设计判断。'],
      process: ['展示提示词方向、画面筛选和后期设计整合过程。'],
      outcome: ['输出可用于商业视觉参考和风格探索的图像实践。'],
    },
    highlights: [
      { label: '流程', body: '强调从生成素材到设计落地的判断过程。' },
    ],
  },
  {
    id: 'wahaha-h5',
    title: '娃哈哈 H5 活动视觉',
    category: 'h5',
    tags: ['H5', '活动页面', '移动端视觉'],
    summary: '围绕移动端活动页面组织视觉节奏、场景切换和传播画面。',
    role: 'H5 视觉设计',
    year: '2026',
    cover: 'public/assets/projects/wahaha-h5/cover.png',
    gallery: [
      'public/assets/projects/wahaha-h5/01.png',
      'public/assets/projects/wahaha-h5/02.png',
    ],
    tabs: {
      overview: ['移动端活动视觉需要在首屏快速传达主题。'],
      process: ['依据 H5 浏览顺序组织开场、过程和结果页面。'],
      outcome: ['形成系列移动端页面，适合在详情中按顺序轮播。'],
    },
    highlights: [
      { label: '移动端', body: '考虑竖屏信息密度和点击路径。' },
    ],
  },
  {
    id: 'drawing-coursework',
    title: '手绘与课程作业',
    category: 'drawing',
    tags: ['手绘', '课程作业', '基础能力'],
    summary: '作为补充分类展示造型、手绘和课程训练基础。',
    role: '课程作业',
    year: '2026',
    cover: 'public/assets/projects/drawing-coursework/cover.png',
    gallery: [
      'public/assets/projects/drawing-coursework/01.png',
      'public/assets/projects/drawing-coursework/02.png',
    ],
    tabs: {
      overview: ['补充展示基础造型和课程练习。'],
      process: ['通过头像、树形插画、龙纹练习体现手绘过程。'],
      outcome: ['作为作品集后段补充，不占首页主视觉位置。'],
    },
    highlights: [
      { label: '基础', body: '体现造型、观察和画面组织基础。' },
    ],
  },
];
```

- [ ] **Step 4: Export data from the app entry**

Replace `src/app.js` with:

```js
import { categories, documents, projects, skills } from './data/projects.js';

export const portfolioState = {
  activeCategory: 'all',
  activeProjectId: null,
  activeTab: 'overview',
  activeImageIndex: 0,
};

export function getProjectsByCategory(categoryId) {
  if (categoryId === 'all') {
    return projects;
  }
  return projects.filter((project) => project.category === categoryId);
}

export function getProjectById(projectId) {
  return projects.find((project) => project.id === projectId);
}

console.log(`Loaded ${projects.length} projects, ${categories.length} categories, ${skills.length} skills, and ${Object.keys(documents).length} documents.`);
```

- [ ] **Step 5: Run project tests and static tests**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --test tests/projects.test.mjs tests/static.test.mjs
```

Expected: PASS with all tests passing.

- [ ] **Step 6: Commit**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' add src/data/projects.js src/app.js tests/projects.test.mjs
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' commit -m 'feat: add structured portfolio data'
```

Expected: commit succeeds.

## Task 3: Render Homepage, Filters, Cards, Skills, and Downloads

**Files:**
- Modify: `src/app.js`
- Modify: `tests/static.test.mjs`

- [ ] **Step 1: Add render contract tests**

Append to `tests/static.test.mjs`:

```js
test('index exposes render targets for dynamic portfolio content', () => {
  for (const id of ['hero-marquee', 'skill-tags', 'download-links']) {
    assert.match(html, new RegExp(`id="${id}"`), `missing #${id}`);
  }
});
```

- [ ] **Step 2: Run tests and verify static contract still passes**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --test tests/static.test.mjs
```

Expected: PASS. This confirms the markup already has the render targets.

- [ ] **Step 3: Implement rendering and category filtering**

Replace `src/app.js` with:

```js
import { categories, documents, projects, skills } from './data/projects.js';

const state = {
  activeCategory: 'all',
  activeProjectId: null,
  activeTab: 'overview',
  activeImageIndex: 0,
};

const selectors = {
  heroMarquee: document.querySelector('#hero-marquee'),
  filters: document.querySelector('#category-filters'),
  grid: document.querySelector('#project-grid'),
  skills: document.querySelector('#skill-tags'),
  downloads: document.querySelector('#download-links'),
};

export function getProjectsByCategory(categoryId) {
  if (categoryId === 'all') {
    return projects;
  }
  return projects.filter((project) => project.category === categoryId);
}

export function getProjectById(projectId) {
  return projects.find((project) => project.id === projectId);
}

function createButton(label, className, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
}

function renderHeroMarquee() {
  const featured = projects.slice(0, 4);
  selectors.heroMarquee.replaceChildren(
    ...featured.map((project) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'marquee-card';
      card.setAttribute('aria-label', `查看${project.title}`);
      card.dataset.projectId = project.id;
      card.innerHTML = `<img src="${project.cover}" alt="${project.title}封面">`;
      card.addEventListener('click', () => openProject(project.id));
      return card;
    }),
  );
}

function renderFilters() {
  selectors.filters.replaceChildren(
    ...categories.map((category) => {
      const button = createButton(category.label, 'filter-button', () => {
        state.activeCategory = category.id;
        renderFilters();
        renderProjects();
      });
      button.classList.toggle('is-active', category.id === state.activeCategory);
      button.setAttribute('aria-pressed', String(category.id === state.activeCategory));
      return button;
    }),
  );
}

function renderProjects() {
  const visibleProjects = getProjectsByCategory(state.activeCategory);
  selectors.grid.replaceChildren(
    ...visibleProjects.map((project) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'project-card';
      card.dataset.projectId = project.id;
      card.innerHTML = `
        <figure>
          <img src="${project.cover}" alt="${project.title}封面">
          <figcaption>
            <strong>${project.title}</strong>
            <span>${project.tags.join(' / ')}</span>
          </figcaption>
        </figure>
      `;
      card.addEventListener('click', () => openProject(project.id));
      return card;
    }),
  );
}

function renderSkills() {
  selectors.skills.replaceChildren(
    ...skills.map((skill) => createButton(skill.label, 'filter-button', () => {
      state.activeCategory = skill.category;
      document.querySelector('#works').scrollIntoView({ behavior: 'smooth' });
      renderFilters();
      renderProjects();
    })),
  );
}

function renderDownloads() {
  selectors.downloads.replaceChildren(
    ...Object.values(documents).map((documentLink) => {
      const link = document.createElement('a');
      link.className = 'button primary';
      link.href = documentLink.href;
      link.download = '';
      link.textContent = documentLink.label;
      link.setAttribute('aria-label', documentLink.description);
      return link;
    }),
  );
}

function openProject(projectId) {
  state.activeProjectId = projectId;
  state.activeTab = 'overview';
  state.activeImageIndex = 0;
  window.dispatchEvent(new CustomEvent('portfolio:open-project', { detail: { projectId } }));
}

function init() {
  renderHeroMarquee();
  renderFilters();
  renderProjects();
  renderSkills();
  renderDownloads();
}

init();
```

- [ ] **Step 4: Run all current tests**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --test tests/projects.test.mjs tests/static.test.mjs
```

Expected: PASS.

- [ ] **Step 5: Commit**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' add src/app.js tests/static.test.mjs
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' commit -m 'feat: render portfolio overview sections'
```

Expected: commit succeeds.

## Task 4: Project Detail Dialog, Tabs, Gallery, and Lightbox

**Files:**
- Modify: `src/app.js`
- Modify: `src/styles.css`
- Modify: `tests/static.test.mjs`

- [ ] **Step 1: Extend static test for dialog controls**

Append to `tests/static.test.mjs`:

```js
test('dialog controls expose accessible labels', () => {
  assert.match(html, /aria-label="关闭项目详情"/);
  assert.match(html, /aria-label="关闭图片预览"/);
  assert.match(html, /aria-label="上一张图片"/);
  assert.match(html, /aria-label="下一张图片"/);
});
```

- [ ] **Step 2: Run tests and verify they pass**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --test tests/static.test.mjs
```

Expected: PASS.

- [ ] **Step 3: Add detail and lightbox implementation**

In `src/app.js`, extend `selectors`:

```js
const selectors = {
  heroMarquee: document.querySelector('#hero-marquee'),
  filters: document.querySelector('#category-filters'),
  grid: document.querySelector('#project-grid'),
  skills: document.querySelector('#skill-tags'),
  downloads: document.querySelector('#download-links'),
  projectDialog: document.querySelector('#project-dialog'),
  projectDetail: document.querySelector('#project-detail'),
  closeDialog: document.querySelector('.close-dialog'),
  lightbox: document.querySelector('#lightbox'),
  lightboxImage: document.querySelector('#lightbox-image'),
  closeLightbox: document.querySelector('.close-lightbox'),
  lightboxPrev: document.querySelector('.lightbox-prev'),
  lightboxNext: document.querySelector('.lightbox-next'),
};
```

Add these functions before `init()`:

```js
function renderProjectDetail() {
  const project = getProjectById(state.activeProjectId);
  if (!project) {
    return;
  }

  selectors.projectDetail.innerHTML = `
    <header class="detail-header">
      <p class="eyebrow">${project.role} / ${project.year}</p>
      <h2 id="dialog-title">${project.title}</h2>
      <p>${project.summary}</p>
      <div class="tag-row">${project.tags.map((tag) => `<span>${tag}</span>`).join('')}</div>
    </header>
    <div class="detail-layout">
      <div class="detail-gallery">
        <button class="gallery-image" type="button" aria-label="放大当前图片">
          <img src="${project.gallery[state.activeImageIndex]}" alt="${project.title}作品图 ${state.activeImageIndex + 1}">
        </button>
        <div class="gallery-controls">
          <button class="button secondary detail-prev" type="button">上一张</button>
          <span>${state.activeImageIndex + 1} / ${project.gallery.length}</span>
          <button class="button secondary detail-next" type="button">下一张</button>
        </div>
      </div>
      <div class="detail-copy">
        <div class="tab-list" role="tablist" aria-label="${project.title}内容切换">
          ${['overview', 'process', 'outcome'].map((tab) => `
            <button class="tab-button ${state.activeTab === tab ? 'is-active' : ''}" type="button" role="tab" aria-selected="${state.activeTab === tab}" data-tab="${tab}">
              ${tab === 'overview' ? '概览' : tab === 'process' ? '过程' : '成果'}
            </button>
          `).join('')}
        </div>
        <div class="tab-panel">
          ${project.tabs[state.activeTab].map((line) => `<p>${line}</p>`).join('')}
        </div>
        <div class="highlight-list">
          ${project.highlights.map((highlight) => `
            <details>
              <summary>${highlight.label}</summary>
              <p>${highlight.body}</p>
            </details>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  selectors.projectDetail.querySelector('.gallery-image').addEventListener('click', openLightbox);
  selectors.projectDetail.querySelector('.detail-prev').addEventListener('click', () => shiftDetailImage(-1));
  selectors.projectDetail.querySelector('.detail-next').addEventListener('click', () => shiftDetailImage(1));
  selectors.projectDetail.querySelectorAll('.tab-button').forEach((button) => {
    button.addEventListener('click', () => {
      state.activeTab = button.dataset.tab;
      renderProjectDetail();
    });
  });
}

function openProject(projectId) {
  state.activeProjectId = projectId;
  state.activeTab = 'overview';
  state.activeImageIndex = 0;
  renderProjectDetail();
  selectors.projectDialog.showModal();
}

function shiftDetailImage(direction) {
  const project = getProjectById(state.activeProjectId);
  state.activeImageIndex = (state.activeImageIndex + direction + project.gallery.length) % project.gallery.length;
  renderProjectDetail();
}

function openLightbox() {
  const project = getProjectById(state.activeProjectId);
  selectors.lightboxImage.src = project.gallery[state.activeImageIndex];
  selectors.lightboxImage.alt = `${project.title}大图 ${state.activeImageIndex + 1}`;
  selectors.lightbox.showModal();
}

function shiftLightboxImage(direction) {
  shiftDetailImage(direction);
  const project = getProjectById(state.activeProjectId);
  selectors.lightboxImage.src = project.gallery[state.activeImageIndex];
  selectors.lightboxImage.alt = `${project.title}大图 ${state.activeImageIndex + 1}`;
}

function bindDialogEvents() {
  selectors.closeDialog.addEventListener('click', () => selectors.projectDialog.close());
  selectors.closeLightbox.addEventListener('click', () => selectors.lightbox.close());
  selectors.lightboxPrev.addEventListener('click', () => shiftLightboxImage(-1));
  selectors.lightboxNext.addEventListener('click', () => shiftLightboxImage(1));
}
```

Remove the earlier temporary `openProject` function that dispatches `portfolio:open-project`.

Update `init()`:

```js
function init() {
  renderHeroMarquee();
  renderFilters();
  renderProjects();
  renderSkills();
  renderDownloads();
  bindDialogEvents();
}
```

- [ ] **Step 4: Add detail styles**

Append to `src/styles.css`:

```css
.close-dialog,
.close-lightbox {
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 2;
}

.project-detail {
  padding: clamp(24px, 5vw, 56px);
}

.detail-header {
  max-width: 760px;
  margin-bottom: 28px;
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-row span,
.skill-tags button {
  border: 1px solid #d5cabb;
  border-radius: 999px;
  padding: 8px 12px;
}

.detail-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(280px, 0.85fr);
  gap: 28px;
}

.gallery-image {
  width: 100%;
  border: 0;
  padding: 0;
  cursor: zoom-in;
  background: #efe5d8;
}

.gallery-image img {
  display: block;
  width: 100%;
  max-height: 68vh;
  object-fit: contain;
}

.gallery-controls,
.tab-list {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 12px;
}

.tab-button {
  min-height: 40px;
  border: 1px solid #cfc5b8;
  border-radius: 999px;
  padding: 0 14px;
  background: transparent;
  cursor: pointer;
}

.tab-button.is-active {
  background: #1b1a17;
  color: #fffaf2;
}

.tab-panel {
  margin-top: 18px;
  color: #4e473f;
  line-height: 1.8;
}

.highlight-list {
  display: grid;
  gap: 10px;
  margin-top: 20px;
}

.highlight-list details {
  border-top: 1px solid #ded4c7;
  padding-top: 10px;
}

.lightbox {
  width: min(1200px, calc(100vw - 24px));
  height: min(820px, calc(100vh - 24px));
  background: #10100f;
}

.lightbox img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 56px;
}

.lightbox-prev,
.lightbox-next {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
}

.lightbox-prev {
  left: 16px;
}

.lightbox-next {
  right: 16px;
}

@media (max-width: 760px) {
  .detail-layout {
    grid-template-columns: 1fr;
  }

  .project-dialog {
    width: 100vw;
    height: 100vh;
    max-width: 100vw;
    max-height: 100vh;
    border-radius: 0;
  }
}
```

- [ ] **Step 5: Run tests**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --test tests/projects.test.mjs tests/static.test.mjs
```

Expected: PASS.

- [ ] **Step 6: Commit**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' add src/app.js src/styles.css tests/static.test.mjs
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' commit -m 'feat: add interactive project detail viewer'
```

Expected: commit succeeds.

## Task 5: Motion Layer and Responsive Polish

**Files:**
- Modify: `src/app.js`
- Modify: `src/styles.css`

- [ ] **Step 1: Add scroll reveal and image loading behavior**

Add this function to `src/app.js` before `init()`:

```js
function bindMotion() {
  const revealItems = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.16 });

  revealItems.forEach((item) => observer.observe(item));
}
```

Update `init()`:

```js
function init() {
  renderHeroMarquee();
  renderFilters();
  renderProjects();
  renderSkills();
  renderDownloads();
  bindDialogEvents();
  bindMotion();
}
```

- [ ] **Step 2: Add card animation and focus polish**

Append to `src/styles.css`:

```css
.project-card {
  text-align: left;
}

.project-card span {
  display: block;
  margin-top: 6px;
  color: #786c60;
  font-size: 0.9rem;
}

.project-card img,
.marquee-card img {
  transition: transform 500ms ease;
}

.project-card:hover img,
.marquee-card:hover img,
.project-card:focus-visible img,
.marquee-card:focus-visible img {
  transform: scale(1.04);
}

:focus-visible {
  outline: 3px solid #8f623a;
  outline-offset: 3px;
}

.project-grid {
  transition: opacity 220ms ease;
}

.filter-button.is-active {
  box-shadow: 0 8px 22px rgb(27 26 23 / 0.14);
}

.download-links .button {
  min-width: 148px;
}
```

- [ ] **Step 3: Run tests**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --test tests/projects.test.mjs tests/static.test.mjs
```

Expected: PASS.

- [ ] **Step 4: Manually verify in browser**

Run a static server:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' -m http.server 5173
```

Open:

```text
http://localhost:5173
```

Expected:

- Header sticks to the top.
- Hero and sections reveal on scroll.
- Category filters change visible projects.
- Skills jump to the works section and filter projects.
- Project cards have hover/focus motion.

- [ ] **Step 5: Commit**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' add src/app.js src/styles.css
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' commit -m 'feat: add portfolio motion layer'
```

Expected: commit succeeds.

## Task 6: Optimized Asset Preparation

**Files:**
- Create optimized images under: `public/assets/projects/...`
- Copy documents to: `public/assets/documents/portfolio.pdf`
- Copy documents to: `public/assets/documents/resume.pdf`

- [ ] **Step 1: Create project asset folders**

Run:

```powershell
New-Item -ItemType Directory -Force -Path `
  'public/assets/projects/fanzai-coffee', `
  'public/assets/projects/qingyun', `
  'public/assets/projects/three-squirrels', `
  'public/assets/projects/poster-series', `
  'public/assets/projects/ai-visual-practice', `
  'public/assets/projects/wahaha-h5', `
  'public/assets/projects/drawing-coursework', `
  'public/assets/documents' | Out-Null
```

Expected: folders exist.

- [ ] **Step 2: Copy document files**

Run:

```powershell
Copy-Item -LiteralPath '作品集_.pdf' -Destination 'public/assets/documents/portfolio.pdf' -Force
Copy-Item -LiteralPath '黄佳怡_品牌视觉设计实习简历.pdf' -Destination 'public/assets/documents/resume.pdf' -Force
```

Expected: both document files exist in `public/assets/documents/`.

- [ ] **Step 3: Copy representative project images**

Run:

```powershell
Copy-Item -LiteralPath '饭仔咖啡 (1).png' -Destination 'public/assets/projects/fanzai-coffee/cover.png' -Force
Copy-Item -LiteralPath '饭仔咖啡 (3).png' -Destination 'public/assets/projects/fanzai-coffee/01.png' -Force
Copy-Item -LiteralPath '饭仔咖啡 (4).png' -Destination 'public/assets/projects/fanzai-coffee/02.png' -Force
Copy-Item -LiteralPath '饭仔咖啡 (5).png' -Destination 'public/assets/projects/fanzai-coffee/03.png' -Force

Copy-Item -LiteralPath '轻云1.png' -Destination 'public/assets/projects/qingyun/cover.png' -Force
Copy-Item -LiteralPath '轻云2.png' -Destination 'public/assets/projects/qingyun/01.png' -Force
Copy-Item -LiteralPath '轻云3.png' -Destination 'public/assets/projects/qingyun/02.png' -Force
Copy-Item -LiteralPath '轻云4.png' -Destination 'public/assets/projects/qingyun/03.png' -Force

Copy-Item -LiteralPath '三只松鼠 (1).png' -Destination 'public/assets/projects/three-squirrels/cover.png' -Force
Copy-Item -LiteralPath '三只松鼠 (2).png' -Destination 'public/assets/projects/three-squirrels/01.png' -Force
Copy-Item -LiteralPath '三只松鼠 (3).png' -Destination 'public/assets/projects/three-squirrels/02.png' -Force

Copy-Item -LiteralPath '06海报视觉设计.JPG' -Destination 'public/assets/projects/poster-series/cover.jpg' -Force
Copy-Item -LiteralPath '美妆海报1.png' -Destination 'public/assets/projects/poster-series/01.png' -Force
Copy-Item -LiteralPath '护肤品海报1.png' -Destination 'public/assets/projects/poster-series/02.png' -Force
Copy-Item -LiteralPath '纳爱斯海报设计.png' -Destination 'public/assets/projects/poster-series/03.png' -Force

Copy-Item -LiteralPath '04AI辅助视觉设计实践.png' -Destination 'public/assets/projects/ai-visual-practice/cover.png' -Force
Copy-Item -LiteralPath 'AI (1).png' -Destination 'public/assets/projects/ai-visual-practice/01.png' -Force
Copy-Item -LiteralPath 'AI (2).png' -Destination 'public/assets/projects/ai-visual-practice/02.png' -Force

Copy-Item -LiteralPath '娃哈哈H5 (1).jpg' -Destination 'public/assets/projects/wahaha-h5/cover.jpg' -Force
Copy-Item -LiteralPath '娃哈哈H5 (2).jpg' -Destination 'public/assets/projects/wahaha-h5/01.jpg' -Force
Copy-Item -LiteralPath '娃哈哈H5 (3).jpg' -Destination 'public/assets/projects/wahaha-h5/02.jpg' -Force

Copy-Item -LiteralPath '手绘课程作业-头像与树形插画.png' -Destination 'public/assets/projects/drawing-coursework/cover.png' -Force
Copy-Item -LiteralPath '手绘课程作业-龙纹与版面展示.png' -Destination 'public/assets/projects/drawing-coursework/01.png' -Force
Copy-Item -LiteralPath '手绘课程作业-龙纹与作业说明.png' -Destination 'public/assets/projects/drawing-coursework/02.png' -Force
```

Expected: copied assets exist. The implementation worker must update file extensions in `src/data/projects.js` for any copied `.jpg` cover or gallery paths.

- [ ] **Step 4: Update poster and H5 paths if JPG copies are used**

Modify these paths in `src/data/projects.js`:

```js
cover: 'public/assets/projects/poster-series/cover.jpg',
```

```js
cover: 'public/assets/projects/wahaha-h5/cover.jpg',
gallery: [
  'public/assets/projects/wahaha-h5/01.jpg',
  'public/assets/projects/wahaha-h5/02.jpg',
],
```

- [ ] **Step 5: Run data tests**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --test tests/projects.test.mjs
```

Expected: PASS.

- [ ] **Step 6: Commit**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' add public/assets src/data/projects.js
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' commit -m 'feat: add portfolio web assets'
```

Expected: commit succeeds. If copied assets make the commit very large, reduce image dimensions before committing.

## Task 7: Final Verification and Netlify Readiness

**Files:**
- Create: `netlify.toml`
- Create: `README.md`
- Modify: `tests/static.test.mjs`

- [ ] **Step 1: Add Netlify configuration**

Create `netlify.toml`:

```toml
[build]
  publish = "."

[[headers]]
  for = "/*"
  [headers.values]
    X-Content-Type-Options = "nosniff"
    X-Frame-Options = "DENY"
```

- [ ] **Step 2: Add README**

Create `README.md`:

```markdown
# 黄佳怡互动动态作品集

这是黄佳怡面向品牌视觉设计 / 视觉设计实习岗位的静态作品集网站。

## 本地预览

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' -m http.server 5173
```

打开 `http://localhost:5173`。

## 验证

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --test tests/projects.test.mjs tests/static.test.mjs
```

## 部署

Netlify publish directory 使用项目根目录 `.`。
```

- [ ] **Step 3: Extend static test for deployment metadata**

Append to `tests/static.test.mjs`:

```js
test('index has SEO-critical metadata', () => {
  assert.match(html, /<title>黄佳怡 \| 品牌视觉设计作品集<\/title>/);
  assert.match(html, /name="description"/);
  assert.match(html, /lang="zh-CN"/);
});
```

- [ ] **Step 4: Run all tests**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --test tests/projects.test.mjs tests/static.test.mjs
```

Expected: PASS.

- [ ] **Step 5: Manual verification checklist**

Start the local server:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' -m http.server 5173
```

Open:

```text
http://localhost:5173
```

Verify:

- 首页打开后能看到姓名、定位、按钮和动态封面墙。
- 点击“查看精选项目”滚动到作品区。
- 每个分类按钮能筛选作品。
- 技能标签能跳转并筛选对应作品。
- 每个项目卡片能打开详情。
- 详情内概览 / 过程 / 成果能切换。
- 详情内图片能上一张 / 下一张。
- 点击图片能打开全屏预览。
- 全屏预览能上一张 / 下一张 / 关闭。
- 作品集 PDF 和简历 PDF 链接能打开或下载。
- 手机宽度下内容不重叠，按钮可点击。

- [ ] **Step 6: Commit**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' add netlify.toml README.md tests/static.test.mjs
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' commit -m 'chore: prepare portfolio for static deployment'
```

Expected: commit succeeds.

## Self-Review

- Spec coverage: The plan includes homepage structure, category filtering, project detail tabs, image gallery, full-screen image viewer, skill-driven filtering, PDF/resume downloads, responsive layout, motion, accessibility labels, and Netlify readiness.
- Scope: This is one coherent static website project. It does not include unrelated backend, CMS, analytics, login, or 3D exhibit work.
- Type consistency: Data fields used in `src/app.js` match the objects defined in `src/data/projects.js`: `id`, `title`, `category`, `tags`, `summary`, `role`, `year`, `cover`, `gallery`, `tabs`, and `highlights`.
- Testing: Node built-in tests verify structural HTML requirements and data completeness. Manual browser verification covers animation and interaction behavior that unit tests cannot reliably validate without adding browser dependencies.
