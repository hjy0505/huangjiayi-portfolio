# Portfolio 2.0 Case Study Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the live Huang Jiayi portfolio into a more editorial, content-rich case-study website with fuller project galleries and stronger interactive detail views.

**Architecture:** Keep the current static vanilla HTML/CSS/JS structure. Generate additional web-ready JPG assets from the existing `portfolio.pdf`, enrich `src/data/projects.js`, then render the richer data through upgraded cards, case-study detail sections, image gallery thumbnails, lightbox navigation, and next-project navigation.

**Tech Stack:** Static HTML, CSS, ES modules, Node built-in test runner, Python with `pypdfium2` and Pillow for PDF page rendering, GitHub + Netlify deployment.

---

## File Structure

- Create: `tools/render_portfolio_pages.py`
  - Renders selected pages from `public/assets/documents/portfolio.pdf` into project gallery JPGs under `public/assets/projects/<project-id>/case-XX.jpg`.
  - Uses deterministic page mappings based on the inspected 65-page PDF.
- Modify: `src/data/projects.js`
  - Adds `index`, `featured`, `deliverables`, `heroImage`, `galleryLayout`, and `sections`.
  - Adds richer galleries for key projects.
  - Adds two stronger brand/case-study projects from PDF pages: `quansheng-baiyu` and `molly-ip-visual`.
- Modify: `src/app.js`
  - Renders editorial project cards.
  - Renders the detail dialog as a case-study page with hero, info bar, highlight cards, tabs, full gallery grid, lightbox from any image, and next-project navigation.
  - Keeps PDF links opening online in a new tab.
- Modify: `src/styles.css`
  - Updates homepage grid, cards, detail modal, gallery grid, info bars, hover states, and mobile layout.
- Modify: `tests/projects.test.mjs`
  - Covers new data shape, new project ids, richer galleries, and online PDF behavior.
- Modify: `tests/static.test.mjs`
  - Covers render hooks/classes for the case-study UI, lightbox behavior, and responsive CSS contracts.

---

### Task 1: Render More Project Images From The Existing PDF

**Files:**
- Create: `tools/render_portfolio_pages.py`
- Generate: `public/assets/projects/fanzai-coffee/case-01.jpg` through `case-07.jpg`
- Generate: `public/assets/projects/quansheng-baiyu/case-01.jpg` through `case-07.jpg`
- Generate: `public/assets/projects/wahaha-h5/case-01.jpg` through `case-06.jpg`
- Generate: `public/assets/projects/ai-visual-practice/case-01.jpg` through `case-08.jpg`
- Generate: `public/assets/projects/qingyun/case-01.jpg` through `case-04.jpg`
- Generate: `public/assets/projects/molly-ip-visual/case-01.jpg` through `case-06.jpg`
- Generate: `public/assets/projects/poster-series/case-01.jpg` through `case-12.jpg`
- Generate: `public/assets/projects/drawing-coursework/case-01.jpg` through `case-03.jpg`

- [ ] **Step 1: Add the rendering script**

Create `tools/render_portfolio_pages.py`:

```python
from pathlib import Path

import pypdfium2 as pdfium
from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
PDF_PATH = ROOT / "public" / "assets" / "documents" / "portfolio.pdf"
PROJECTS_DIR = ROOT / "public" / "assets" / "projects"

PAGE_MAP = {
    "fanzai-coffee": [6, 7, 8, 9, 10, 11, 12],
    "quansheng-baiyu": [13, 14, 15, 16, 17, 18, 19],
    "wahaha-h5": [21, 22, 23, 24, 25, 26],
    "ai-visual-practice": [28, 29, 30, 31, 32, 33, 34, 35],
    "qingyun": [37, 38, 39, 40],
    "molly-ip-visual": [41, 42, 43, 44, 45, 46],
    "poster-series": [49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60],
    "drawing-coursework": [62, 63, 64],
}


def fit_to_long_edge(image: Image.Image, long_edge: int = 1800) -> Image.Image:
    width, height = image.size
    scale = long_edge / max(width, height)
    if scale >= 1:
        return image

    resized_size = (round(width * scale), round(height * scale))
    return image.resize(resized_size, Image.Resampling.LANCZOS)


def render_page(pdf: pdfium.PdfDocument, one_based_page: int) -> Image.Image:
    page = pdf[one_based_page - 1]
    bitmap = page.render(scale=2.2)
    image = bitmap.to_pil().convert("RGB")
    return fit_to_long_edge(image)


def main() -> None:
    if not PDF_PATH.exists():
        raise FileNotFoundError(f"Missing PDF: {PDF_PATH}")

    pdf = pdfium.PdfDocument(str(PDF_PATH))
    for project_id, pages in PAGE_MAP.items():
        output_dir = PROJECTS_DIR / project_id
        output_dir.mkdir(parents=True, exist_ok=True)

        for image_index, page_number in enumerate(pages, start=1):
            image = render_page(pdf, page_number)
            output_path = output_dir / f"case-{image_index:02}.jpg"
            image.save(output_path, format="JPEG", quality=82, optimize=True, progressive=True)
            print(f"{project_id}: page {page_number} -> {output_path.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
```

- [ ] **Step 2: Run the renderer**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' tools/render_portfolio_pages.py
```

Expected:

```text
fanzai-coffee: page 6 -> public\assets\projects\fanzai-coffee\case-01.jpg
fanzai-coffee: page 7 -> public\assets\projects\fanzai-coffee\case-02.jpg
...
drawing-coursework: page 64 -> public\assets\projects\drawing-coursework\case-03.jpg
```

- [ ] **Step 3: Verify generated image counts**

Run:

```powershell
Get-ChildItem -Recurse -Filter 'case-*.jpg' public\assets\projects | Group-Object { Split-Path $_.DirectoryName -Leaf } | Select-Object Name,Count
```

Expected:

```text
Name               Count
----               -----
ai-visual-practice 8
drawing-coursework 3
fanzai-coffee      7
molly-ip-visual    6
poster-series      12
qingyun            4
quansheng-baiyu    7
wahaha-h5          6
```

- [ ] **Step 4: Commit rendered asset script and images**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' add tools/render_portfolio_pages.py public/assets/projects
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' commit -m "chore: render portfolio case study assets"
```

Expected: commit succeeds and includes the script plus generated `case-*.jpg` assets.

---

### Task 2: Expand Project Data For Rich Case Studies

**Files:**
- Modify: `src/data/projects.js`
- Modify: `tests/projects.test.mjs`

- [ ] **Step 1: Write failing tests for the richer project model**

Update `tests/projects.test.mjs` so the required ids and data checks expect nine projects and the new fields:

```javascript
const requiredProjectIds = [
  'fanzai-coffee',
  'quansheng-baiyu',
  'qingyun',
  'molly-ip-visual',
  'three-squirrels',
  'poster-series',
  'ai-visual-practice',
  'wahaha-h5',
  'drawing-coursework',
];

const richGalleryMinimums = new Map([
  ['fanzai-coffee', 7],
  ['quansheng-baiyu', 7],
  ['qingyun', 4],
  ['molly-ip-visual', 6],
  ['poster-series', 12],
  ['ai-visual-practice', 8],
  ['wahaha-h5', 6],
  ['drawing-coursework', 3],
]);
```

Replace the existing `projects have complete interactive detail data` test with this test:

```javascript
test('projects have complete case study data', () => {
  assert.equal(projects.length, 9);
  const categoryIds = new Set(categories.map((category) => category.id));
  const projectIds = new Set();

  for (const project of projects) {
    assert.ok(project.id);
    assert.ok(!projectIds.has(project.id), `${project.id} is duplicated`);
    projectIds.add(project.id);
    assert.match(project.index, /^\d{2}$/);
    assert.equal(typeof project.featured, 'boolean');
    assert.ok(project.title);
    assert.ok(categoryIds.has(project.category), `${project.id} has invalid category`);
    assert.ok(Array.isArray(project.tags), `${project.id} tags must be an array`);
    assert.ok(project.tags.length > 0, `${project.id} needs tags`);
    assert.ok(project.summary);
    assert.ok(project.role);
    assert.ok(project.year);
    assert.ok(project.cover);
    assert.ok(project.heroImage);
    assert.ok(['grid', 'masonry', 'feature'].includes(project.galleryLayout));
    assert.ok(Array.isArray(project.deliverables), `${project.id} deliverables must be an array`);
    assert.ok(project.deliverables.length > 0, `${project.id} needs deliverables`);
    assert.ok(Array.isArray(project.gallery), `${project.id} gallery must be an array`);
    assert.ok(project.gallery.length >= 3, `${project.id} needs at least three gallery images`);
    assert.ok(project.tabs.overview.length > 0);
    assert.ok(project.tabs.process.length > 0);
    assert.ok(project.tabs.outcome.length > 0);
    assert.ok(project.highlights.length >= 2);
    assert.ok(Array.isArray(project.sections), `${project.id} sections must be an array`);
    assert.ok(project.sections.length >= 2, `${project.id} needs case study sections`);

    for (const highlight of project.highlights) {
      assert.ok(highlight.label, `${project.id} highlight needs label`);
      assert.ok(highlight.body, `${project.id} highlight needs body`);
    }

    for (const section of project.sections) {
      assert.ok(section.title, `${project.id} section needs title`);
      assert.ok(section.body, `${project.id} section needs body`);
      assert.ok(Array.isArray(section.images), `${project.id} section images must be an array`);
    }
  }
});

test('key case study projects have expanded galleries', () => {
  for (const [projectId, minimum] of richGalleryMinimums) {
    const project = getProjectById(projectId);
    assert.ok(project, `${projectId} must exist`);
    assert.ok(project.gallery.length >= minimum, `${projectId} needs at least ${minimum} images`);
  }
});

test('featured projects are available for the homepage editorial grid', () => {
  const featuredProjects = projects.filter((project) => project.featured);

  assert.ok(featuredProjects.length >= 4);
  assert.deepEqual(featuredProjects.slice(0, 4).map((project) => project.id), [
    'fanzai-coffee',
    'quansheng-baiyu',
    'qingyun',
    'molly-ip-visual',
  ]);
});
```

- [ ] **Step 2: Run tests and verify the expected failure**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --test
```

Expected: failing assertions because `src/data/projects.js` does not yet include the new fields, new project ids, or expanded galleries.

- [ ] **Step 3: Expand `src/data/projects.js`**

For every project, add:

```javascript
index: '01',
featured: true,
deliverables: ['品牌视觉', '包装延展', '展示页面'],
heroImage: 'public/assets/projects/fanzai-coffee/case-07.jpg',
galleryLayout: 'feature',
sections: [
  {
    title: '项目背景',
    body: '围绕年轻化咖啡品牌的识别、空间触点、周边与包装延展，建立亲和、有记忆点且适合展示的品牌视觉系统。',
    images: [
      'public/assets/projects/fanzai-coffee/case-01.jpg',
      'public/assets/projects/fanzai-coffee/case-02.jpg',
    ],
  },
  {
    title: '视觉延展',
    body: '将角色、色彩、菜单、门店陈列和周边物料组织成统一的视觉语言，让项目从单张画面变成完整品牌案例。',
    images: [
      'public/assets/projects/fanzai-coffee/case-06.jpg',
      'public/assets/projects/fanzai-coffee/case-07.jpg',
    ],
  },
],
```

Use the following exact project order and gallery paths:

```javascript
[
  {
    id: 'fanzai-coffee',
    index: '01',
    featured: true,
    heroImage: 'public/assets/projects/fanzai-coffee/case-07.jpg',
    galleryLayout: 'feature',
    gallery: [
      'public/assets/projects/fanzai-coffee/case-01.jpg',
      'public/assets/projects/fanzai-coffee/case-02.jpg',
      'public/assets/projects/fanzai-coffee/case-03.jpg',
      'public/assets/projects/fanzai-coffee/case-04.jpg',
      'public/assets/projects/fanzai-coffee/case-05.jpg',
      'public/assets/projects/fanzai-coffee/case-06.jpg',
      'public/assets/projects/fanzai-coffee/case-07.jpg',
    ],
  },
  {
    id: 'quansheng-baiyu',
    index: '02',
    featured: true,
    heroImage: 'public/assets/projects/quansheng-baiyu/case-01.jpg',
    galleryLayout: 'masonry',
    gallery: [
      'public/assets/projects/quansheng-baiyu/case-01.jpg',
      'public/assets/projects/quansheng-baiyu/case-02.jpg',
      'public/assets/projects/quansheng-baiyu/case-03.jpg',
      'public/assets/projects/quansheng-baiyu/case-04.jpg',
      'public/assets/projects/quansheng-baiyu/case-05.jpg',
      'public/assets/projects/quansheng-baiyu/case-06.jpg',
      'public/assets/projects/quansheng-baiyu/case-07.jpg',
    ],
  },
  {
    id: 'qingyun',
    index: '03',
    featured: true,
    heroImage: 'public/assets/projects/qingyun/case-01.jpg',
    galleryLayout: 'feature',
    gallery: [
      'public/assets/projects/qingyun/case-01.jpg',
      'public/assets/projects/qingyun/case-02.jpg',
      'public/assets/projects/qingyun/case-03.jpg',
      'public/assets/projects/qingyun/case-04.jpg',
    ],
  },
  {
    id: 'molly-ip-visual',
    index: '04',
    featured: true,
    heroImage: 'public/assets/projects/molly-ip-visual/case-01.jpg',
    galleryLayout: 'masonry',
    gallery: [
      'public/assets/projects/molly-ip-visual/case-01.jpg',
      'public/assets/projects/molly-ip-visual/case-02.jpg',
      'public/assets/projects/molly-ip-visual/case-03.jpg',
      'public/assets/projects/molly-ip-visual/case-04.jpg',
      'public/assets/projects/molly-ip-visual/case-05.jpg',
      'public/assets/projects/molly-ip-visual/case-06.jpg',
    ],
  },
  {
    id: 'three-squirrels',
    index: '05',
    featured: false,
    heroImage: 'public/assets/projects/three-squirrels/cover.jpg',
    galleryLayout: 'grid',
    gallery: [
      'public/assets/projects/three-squirrels/cover.jpg',
      'public/assets/projects/three-squirrels/01.jpg',
      'public/assets/projects/three-squirrels/02.jpg',
    ],
  },
  {
    id: 'poster-series',
    index: '06',
    featured: true,
    heroImage: 'public/assets/projects/poster-series/case-01.jpg',
    galleryLayout: 'masonry',
    gallery: [
      'public/assets/projects/poster-series/case-01.jpg',
      'public/assets/projects/poster-series/case-02.jpg',
      'public/assets/projects/poster-series/case-03.jpg',
      'public/assets/projects/poster-series/case-04.jpg',
      'public/assets/projects/poster-series/case-05.jpg',
      'public/assets/projects/poster-series/case-06.jpg',
      'public/assets/projects/poster-series/case-07.jpg',
      'public/assets/projects/poster-series/case-08.jpg',
      'public/assets/projects/poster-series/case-09.jpg',
      'public/assets/projects/poster-series/case-10.jpg',
      'public/assets/projects/poster-series/case-11.jpg',
      'public/assets/projects/poster-series/case-12.jpg',
    ],
  },
  {
    id: 'ai-visual-practice',
    index: '07',
    featured: true,
    heroImage: 'public/assets/projects/ai-visual-practice/case-01.jpg',
    galleryLayout: 'masonry',
    gallery: [
      'public/assets/projects/ai-visual-practice/case-01.jpg',
      'public/assets/projects/ai-visual-practice/case-02.jpg',
      'public/assets/projects/ai-visual-practice/case-03.jpg',
      'public/assets/projects/ai-visual-practice/case-04.jpg',
      'public/assets/projects/ai-visual-practice/case-05.jpg',
      'public/assets/projects/ai-visual-practice/case-06.jpg',
      'public/assets/projects/ai-visual-practice/case-07.jpg',
      'public/assets/projects/ai-visual-practice/case-08.jpg',
    ],
  },
  {
    id: 'wahaha-h5',
    index: '08',
    featured: false,
    heroImage: 'public/assets/projects/wahaha-h5/case-01.jpg',
    galleryLayout: 'masonry',
    gallery: [
      'public/assets/projects/wahaha-h5/case-01.jpg',
      'public/assets/projects/wahaha-h5/case-02.jpg',
      'public/assets/projects/wahaha-h5/case-03.jpg',
      'public/assets/projects/wahaha-h5/case-04.jpg',
      'public/assets/projects/wahaha-h5/case-05.jpg',
      'public/assets/projects/wahaha-h5/case-06.jpg',
    ],
  },
  {
    id: 'drawing-coursework',
    index: '09',
    featured: false,
    heroImage: 'public/assets/projects/drawing-coursework/case-01.jpg',
    galleryLayout: 'grid',
    gallery: [
      'public/assets/projects/drawing-coursework/case-01.jpg',
      'public/assets/projects/drawing-coursework/case-02.jpg',
      'public/assets/projects/drawing-coursework/case-03.jpg',
    ],
  },
]
```

Keep the existing Chinese category labels, document links, skill list, and PDF links. Add Chinese summaries, highlights, tabs, deliverables, and sections for the new `quansheng-baiyu` and `molly-ip-visual` projects.

- [ ] **Step 4: Run tests and verify the data passes**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --test
```

Expected: data tests pass; static UI tests may still fail if they expect old markup/class contracts.

- [ ] **Step 5: Commit data changes**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' add src/data/projects.js tests/projects.test.mjs
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' commit -m "feat: expand portfolio case study data"
```

Expected: commit succeeds.

---

### Task 3: Upgrade Project Cards And Case-Study Detail Rendering

**Files:**
- Modify: `src/app.js`
- Modify: `tests/static.test.mjs`

- [ ] **Step 1: Write failing static tests for new render contracts**

Add this test to `tests/static.test.mjs`:

```javascript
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
```

- [ ] **Step 2: Run tests and verify the expected failure**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --test tests/static.test.mjs
```

Expected: failing assertions for missing functions/classes.

- [ ] **Step 3: Update `src/app.js` helpers**

Add these helpers after `getProjectById`:

```javascript
function getCategoryLabel(categoryId) {
  return categories.find((category) => category.id === categoryId)?.label ?? categoryId;
}

function getFeaturedProjects() {
  return projects.filter((project) => project.featured).slice(0, 4);
}

function getNextProject(projectId) {
  const projectIndex = projects.findIndex((project) => project.id === projectId);
  if (projectIndex === -1) {
    return undefined;
  }

  return projects[(projectIndex + 1) % projects.length];
}

function createImageElement(src, alt, loading = 'lazy') {
  const image = document.createElement('img');
  image.src = src;
  image.alt = alt;
  image.loading = loading;
  image.decoding = 'async';
  return image;
}
```

- [ ] **Step 4: Update hero marquee rendering**

In `renderHeroMarquee`, replace `projects.slice(0, 4)` with:

```javascript
const featuredProjects = getFeaturedProjects();
```

Render each marquee card with image plus overlay:

```javascript
card.innerHTML = `
  <img src="${project.heroImage ?? project.cover}" alt="${project.title} cover">
  <span class="marquee-card-index">${project.index}</span>
  <span class="marquee-card-title">${project.title}</span>
`;
```

- [ ] **Step 5: Update project card rendering**

In `renderProjects`, replace the card `innerHTML` with:

```javascript
card.innerHTML = `
  <figure>
    <img src="${project.cover}" alt="${project.title} cover" loading="lazy" decoding="async">
    <figcaption>
      <span class="project-card-index">${project.index}</span>
      <span class="project-card-meta">${getCategoryLabel(project.category)} / ${project.year}</span>
      <strong>${project.title}</strong>
      <span>${project.summary}</span>
      <small class="project-card-count">${project.gallery.length} images</small>
    </figcaption>
  </figure>
`;
```

- [ ] **Step 6: Add case-study render helpers**

Add these functions before `renderProjectDetail`:

```javascript
function renderInfoBar(project) {
  const infoBar = document.createElement('dl');
  infoBar.className = 'case-info-bar';

  const items = [
    ['类别', getCategoryLabel(project.category)],
    ['角色', project.role],
    ['输出', project.deliverables.join(' / ')],
    ['图集', `${project.gallery.length} images`],
  ];

  infoBar.replaceChildren(
    ...items.flatMap(([label, value]) => {
      const term = createTextElement('dt', '', label);
      const detail = createTextElement('dd', '', value);
      return [term, detail];
    }),
  );

  return infoBar;
}

function renderCaseStudySections(project) {
  const wrapper = document.createElement('section');
  wrapper.className = 'case-sections';
  wrapper.setAttribute('aria-label', 'Case study sections');

  wrapper.replaceChildren(
    ...project.sections.map((section) => {
      const sectionElement = document.createElement('article');
      sectionElement.className = 'case-section';

      const copy = document.createElement('div');
      copy.className = 'case-section-copy';
      copy.replaceChildren(
        createTextElement('h3', '', section.title),
        createTextElement('p', '', section.body),
      );

      const images = document.createElement('div');
      images.className = 'case-section-images';
      images.replaceChildren(
        ...section.images.map((imagePath) => {
          const imageIndex = project.gallery.indexOf(imagePath);
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'case-gallery-item';
          button.setAttribute('aria-label', `Open ${section.title} image`);
          button.append(createImageElement(imagePath, `${project.title} ${section.title}`));
          button.addEventListener('click', () => openLightbox(Math.max(0, imageIndex)));
          return button;
        }),
      );

      sectionElement.replaceChildren(copy, images);
      return sectionElement;
    }),
  );

  return wrapper;
}

function renderGalleryGrid(project) {
  const gallery = document.createElement('section');
  gallery.className = `case-gallery-grid is-${project.galleryLayout}`;
  gallery.setAttribute('aria-label', 'Project image gallery');

  gallery.replaceChildren(
    ...project.gallery.map((imagePath, imageIndex) => {
      const galleryButton = document.createElement('button');
      galleryButton.type = 'button';
      galleryButton.className = 'case-gallery-item';
      galleryButton.setAttribute('aria-label', `Open image ${imageIndex + 1} of ${project.gallery.length}`);
      galleryButton.append(createImageElement(imagePath, `${project.title} image ${imageIndex + 1}`));
      galleryButton.addEventListener('click', () => openLightbox(imageIndex));
      return galleryButton;
    }),
  );

  return gallery;
}
```

- [ ] **Step 7: Replace `renderProjectDetail` layout**

Inside `renderProjectDetail`, build the detail in this order:

```javascript
const nextProject = getNextProject(project.id);

const hero = document.createElement('section');
hero.className = 'case-hero';

const heroCopy = document.createElement('div');
heroCopy.className = 'case-hero-copy';
heroCopy.replaceChildren(meta, title, summary, tags);

const heroMedia = document.createElement('div');
heroMedia.className = 'case-hero-media';
heroMedia.append(createImageElement(project.heroImage ?? project.cover, `${project.title} hero`, 'eager'));

hero.replaceChildren(heroCopy, heroMedia);
```

Keep the existing tabs/panel behavior, then replace the final render call with:

```javascript
const nextProjectButton = createButton(
  `Next / ${nextProject?.title ?? projects[0].title}`,
  'next-project-button',
  () => openProject(nextProject?.id ?? projects[0].id),
);

selectors.projectDetail.replaceChildren(
  hero,
  renderInfoBar(project),
  highlights,
  tabs,
  panel,
  renderCaseStudySections(project),
  renderGalleryGrid(project),
  nextProjectButton,
);
```

- [ ] **Step 8: Update `openLightbox` signature**

Replace:

```javascript
function openLightbox() {
```

with:

```javascript
function openLightbox(imageIndex = portfolioState.activeImageIndex) {
```

Add as the first line inside the function after the guard:

```javascript
portfolioState.activeImageIndex = imageIndex;
```

- [ ] **Step 9: Run tests**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --test
```

Expected: all JavaScript/static tests pass.

- [ ] **Step 10: Commit render changes**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' add src/app.js tests/static.test.mjs
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' commit -m "feat: render portfolio case study details"
```

Expected: commit succeeds.

---

### Task 4: Redesign The Visual System For Editorial Portfolio Feel

**Files:**
- Modify: `src/styles.css`
- Modify: `tests/static.test.mjs`

- [ ] **Step 1: Add failing CSS contract tests**

Add this test to `tests/static.test.mjs`:

```javascript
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
```

- [ ] **Step 2: Run tests and verify the expected failure**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --test tests/static.test.mjs
```

Expected: failing assertions for missing CSS selectors.

- [ ] **Step 3: Add editorial card and case-study CSS**

Append the following CSS to `src/styles.css`, then fold duplicate/conflicting older rules if the browser view looks cramped:

```css
.marquee-card {
  position: relative;
  min-height: 220px;
  cursor: pointer;
}

.marquee-card::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgb(0 0 0 / 0) 40%, rgb(0 0 0 / 0.58));
}

.marquee-card-index,
.marquee-card-title {
  position: absolute;
  z-index: 1;
  left: 14px;
  color: #fffaf2;
}

.marquee-card-index {
  top: 12px;
  font-size: 0.78rem;
}

.marquee-card-title {
  right: 14px;
  bottom: 14px;
  font-weight: 740;
  line-height: 1.35;
}

.project-card figcaption {
  display: grid;
  gap: 8px;
}

.project-card-index,
.project-card-meta,
.project-card-count {
  color: #7b6048;
  font-size: 0.76rem;
  text-transform: uppercase;
}

.project-card strong {
  font-size: 1.08rem;
  line-height: 1.35;
}

.project-card-count {
  width: fit-content;
  border-top: 1px solid #d7cbbc;
  padding-top: 8px;
}

.project-detail {
  display: block;
  padding: 0;
}

.case-hero {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(320px, 1.1fr);
  gap: clamp(22px, 4vw, 48px);
  padding: clamp(28px, 5vw, 56px);
  border-bottom: 1px solid #e2d8ca;
}

.case-hero-copy {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.case-hero-media {
  overflow: hidden;
  border: 1px solid #ded4c7;
  border-radius: 8px;
  background: #e9ded0;
}

.case-hero-media img {
  display: block;
  width: 100%;
  height: 100%;
  max-height: 560px;
  object-fit: contain;
}

.case-info-bar {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1px;
  margin: 0;
  background: #e2d8ca;
  border-bottom: 1px solid #e2d8ca;
}

.case-info-bar dt,
.case-info-bar dd {
  margin: 0;
  background: #fffaf2;
  padding: 14px clamp(12px, 2vw, 20px);
}

.case-info-bar dt {
  color: #7b6048;
  font-size: 0.75rem;
}

.case-info-bar dd {
  color: #1b1a17;
  font-weight: 680;
  line-height: 1.5;
}

.project-tabs,
.tab-panel,
.project-highlights,
.case-sections,
.case-gallery-grid,
.next-project-button {
  margin-inline: clamp(18px, 5vw, 56px);
}

.project-highlights {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
  padding-block: 28px;
}

.project-highlights details {
  border: 1px solid #e2d8ca;
  border-radius: 8px;
  padding: 16px;
  background: #fffdf8;
}

.case-section {
  display: grid;
  grid-template-columns: minmax(220px, 0.72fr) minmax(0, 1.28fr);
  gap: clamp(18px, 4vw, 40px);
  padding: clamp(28px, 5vw, 54px) 0;
  border-top: 1px solid #e2d8ca;
}

.case-section-copy h3 {
  margin: 0;
  font-size: clamp(1.4rem, 3vw, 2.6rem);
}

.case-section-copy p {
  color: #5e564d;
  line-height: 1.8;
}

.case-section-images,
.case-gallery-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.case-gallery-grid {
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  padding-block: 32px 42px;
}

.case-gallery-grid.is-feature .case-gallery-item:first-child,
.case-gallery-grid.is-masonry .case-gallery-item:nth-child(3n + 1) {
  grid-column: span 2;
}

.case-gallery-item {
  overflow: hidden;
  min-height: 160px;
  border: 1px solid #ded4c7;
  border-radius: 8px;
  padding: 0;
  background: #e9ded0;
  cursor: zoom-in;
}

.case-gallery-item img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: transform 380ms ease;
}

.case-gallery-item:hover img,
.case-gallery-item:focus-visible img {
  transform: scale(1.025);
}

.next-project-button {
  width: calc(100% - clamp(36px, 10vw, 112px));
  min-height: 58px;
  margin-bottom: 42px;
  border: 1px solid #1b1a17;
  border-radius: 8px;
  background: #1b1a17;
  color: #fffaf2;
  cursor: pointer;
}

@media (max-width: 900px) {
  .case-hero,
  .case-section {
    grid-template-columns: 1fr;
  }

  .case-info-bar {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .case-info-bar,
  .case-section-images,
  .case-gallery-grid {
    grid-template-columns: 1fr;
  }

  .case-gallery-grid.is-feature .case-gallery-item:first-child,
  .case-gallery-grid.is-masonry .case-gallery-item:nth-child(3n + 1) {
    grid-column: auto;
  }
}
```

- [ ] **Step 4: Run tests**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --test
```

Expected: all tests pass.

- [ ] **Step 5: Commit visual redesign**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' add src/styles.css tests/static.test.mjs
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' commit -m "style: refine editorial portfolio layout"
```

Expected: commit succeeds.

---

### Task 5: Browser QA, Push, And Netlify Check

**Files:**
- Modify only if QA finds a concrete bug: `src/app.js`, `src/styles.css`, or `src/data/projects.js`

- [ ] **Step 1: Run full local tests**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --test
```

Expected:

```text
# pass ...
# fail 0
```

- [ ] **Step 2: Start or reuse a local preview server**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' -e "const http=require('http'),fs=require('fs'),path=require('path'); const root=process.cwd(); const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.pdf':'application/pdf'}; http.createServer((req,res)=>{const urlPath=decodeURIComponent(new URL(req.url,'http://localhost').pathname); const filePath=path.join(root,urlPath==='/'?'index.html':urlPath); if(!filePath.startsWith(root)){res.writeHead(403); return res.end('Forbidden')} fs.readFile(filePath,(err,data)=>{if(err){res.writeHead(404); return res.end('Not found')} res.writeHead(200,{'Content-Type':mime[path.extname(filePath).toLowerCase()]||'application/octet-stream'}); res.end(data)});}).listen(5174,()=>console.log('http://localhost:5174'))"
```

Expected: local preview is available at `http://localhost:5174`.

- [ ] **Step 3: Verify in browser**

Check these flows:

```text
1. Homepage loads and shows four richer featured cards.
2. Works filter buttons still switch categories.
3. Open fanzai-coffee and confirm at least seven images are visible in the detail/gallery.
4. Open poster-series and confirm the gallery has many images.
5. Click a gallery image and confirm lightbox opens that exact image.
6. Use previous/next in lightbox.
7. Click Next project in the detail view.
8. Click 在线查看作品集 and confirm the PDF opens in a new tab instead of downloading.
9. Resize to mobile width and confirm no text overlaps, gallery columns collapse, and dialog remains usable.
```

- [ ] **Step 4: Fix any QA bugs and rerun tests**

If a concrete issue is found, make the smallest scoped change, then run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --test
```

Expected: all tests pass after the fix.

- [ ] **Step 5: Commit QA fixes if any**

If files changed during QA, run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' add src/app.js src/styles.css src/data/projects.js tests
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' commit -m "fix: polish portfolio case study qa"
```

Expected: commit succeeds only if QA produced changes.

- [ ] **Step 6: Push to GitHub**

Run:

```powershell
& 'C:\Users\25603\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe' push origin main
```

Expected: push succeeds and Netlify starts a new deploy from GitHub.

- [ ] **Step 7: Confirm Netlify deploy**

Open Netlify and verify:

```text
Deploy status: Published
Site URL: the portfolio opens successfully
```

Expected: updated portfolio is live.

---

## Self-Review Notes

- Spec coverage: The plan covers richer homepage/cards, expanded content, case-study detail structure, multi-image galleries, lightbox from any gallery image, next-project navigation, PDF online viewing, mobile behavior, asset performance, testing, GitHub push, and Netlify verification.
- Content constraint: The current repository does not contain every original raw project file mentioned in the design spec. The plan solves this by rendering key pages from the existing 65-page `portfolio.pdf` into optimized web images, then using those as gallery assets.
- Scope control: The plan adds two stronger PDF-backed projects (`quansheng-baiyu`, `molly-ip-visual`) and keeps `three-squirrels` as a smaller supporting project because no extra source pages for it were visible in the PDF contact sheet.
- Placeholder scan: No task depends on unknown files or vague future steps. Every command and new script is specified.
- Type consistency: New fields are named consistently across tests, data, and app render helpers: `index`, `featured`, `deliverables`, `heroImage`, `galleryLayout`, and `sections`.
