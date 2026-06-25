import { categories, documents, projects, skills } from './data/projects.js';

export const portfolioState = {
  activeCategory: 'all',
  activeProjectId: null,
  activeTab: 'overview',
  activeImageIndex: 0,
};

const selectors = getSelectors();

export function getProjectsByCategory(categoryId) {
  if (categoryId === 'all') {
    return [...projects];
  }
  return projects.filter((project) => project.category === categoryId);
}

export function getProjectById(projectId) {
  return projects.find((project) => project.id === projectId);
}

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

function getSelectors() {
  if (typeof document === 'undefined') {
    return {};
  }

  return {
    heroMarquee: document.querySelector('#hero-marquee'),
    filters: document.querySelector('#category-filters'),
    grid: document.querySelector('#project-grid'),
    skills: document.querySelector('#skill-tags'),
    downloads: document.querySelector('#download-links'),
    works: document.querySelector('#works'),
    projectDialog: document.querySelector('#project-dialog'),
    projectDetail: document.querySelector('#project-detail'),
    closeDialog: document.querySelector('.close-dialog'),
    lightbox: document.querySelector('#lightbox'),
    lightboxImage: document.querySelector('#lightbox-image'),
    closeLightbox: document.querySelector('.close-lightbox'),
    lightboxPrev: document.querySelector('.lightbox-prev'),
    lightboxNext: document.querySelector('.lightbox-next'),
  };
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
  if (!selectors.heroMarquee) {
    return;
  }

  const featuredProjects = getFeaturedProjects();
  selectors.heroMarquee.replaceChildren(
    ...featuredProjects.map((project) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'marquee-card';
      card.dataset.projectId = project.id;
      card.setAttribute('aria-label', `View ${project.title}`);
      card.innerHTML = `
        <img src="${project.heroImage ?? project.cover}" alt="${project.title} cover">
        <span class="marquee-card-index">${project.index}</span>
        <span class="marquee-card-title">${project.title}</span>
      `;
      card.addEventListener('click', () => openProject(project.id));
      return card;
    }),
  );
}

function renderFilters() {
  if (!selectors.filters) {
    return;
  }

  selectors.filters.replaceChildren(
    ...categories.map((category) => {
      const isActive = category.id === portfolioState.activeCategory;
      const button = createButton(category.label, 'filter-button', () => {
        portfolioState.activeCategory = category.id;
        renderFilters();
        renderProjects();
      });
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
      return button;
    }),
  );
}

function renderProjects() {
  if (!selectors.grid) {
    return;
  }

  const visibleProjects = getProjectsByCategory(portfolioState.activeCategory);
  selectors.grid.replaceChildren(
    ...visibleProjects.map((project) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'project-card';
      card.dataset.projectId = project.id;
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
      card.addEventListener('click', () => openProject(project.id));
      return card;
    }),
  );
}

function renderSkills() {
  if (!selectors.skills) {
    return;
  }

  selectors.skills.replaceChildren(
    ...skills.map((skill) => createButton(skill.label, 'filter-button', () => {
      portfolioState.activeCategory = skill.category;
      renderFilters();
      renderProjects();
      selectors.works?.scrollIntoView({ behavior: 'smooth' });
    })),
  );
}

function renderDownloads() {
  if (!selectors.downloads) {
    return;
  }

  selectors.downloads.replaceChildren(
    ...Object.values(documents).map((documentLink) => {
      const link = document.createElement('a');
      link.className = 'button primary';
      link.href = documentLink.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = documentLink.label;
      link.setAttribute('aria-label', documentLink.description);
      return link;
    }),
  );
}

function getActiveProject() {
  return getProjectById(portfolioState.activeProjectId);
}

function createTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  element.textContent = text;
  return element;
}

function getWrappedImageIndex(project, step) {
  const imageCount = project.gallery.length;
  return (portfolioState.activeImageIndex + step + imageCount) % imageCount;
}

function shiftGalleryImage(step) {
  const project = getActiveProject();
  if (!project) {
    return;
  }

  portfolioState.activeImageIndex = getWrappedImageIndex(project, step);
  renderProjectDetail();
}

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

function renderProjectDetail() {
  const project = getActiveProject();
  if (!selectors.projectDetail || !project) {
    return;
  }

  const nextProject = getNextProject(project.id);

  const meta = createTextElement('p', 'project-meta', `${project.role} / ${project.year}`);
  const title = createTextElement('h2', '', project.title);
  title.id = 'dialog-title';
  const summary = createTextElement('p', 'project-summary', project.summary);
  const tags = document.createElement('ul');
  tags.className = 'project-tags';
  tags.setAttribute('aria-label', 'Project tags');
  tags.replaceChildren(
    ...project.tags.map((tag) => createTextElement('li', '', tag)),
  );

  const hero = document.createElement('section');
  hero.className = 'case-hero';
  const heroCopy = document.createElement('div');
  heroCopy.className = 'case-hero-copy';
  heroCopy.replaceChildren(meta, title, summary, tags);
  const heroMedia = document.createElement('div');
  heroMedia.className = 'case-hero-media';
  heroMedia.append(createImageElement(project.heroImage ?? project.cover, `${project.title} hero`, 'eager'));
  hero.replaceChildren(heroCopy, heroMedia);

  const tabKeys = ['overview', 'process', 'outcome'];
  const tabLabels = {
    overview: 'Overview',
    process: 'Process',
    outcome: 'Outcome',
  };
  const tabs = document.createElement('div');
  tabs.className = 'project-tabs';
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', 'Project detail sections');
  tabs.replaceChildren(
    ...tabKeys.map((tabKey) => {
      const isActive = portfolioState.activeTab === tabKey;
      const tab = createButton(tabLabels[tabKey], 'tab-button', () => {
        portfolioState.activeTab = tabKey;
        renderProjectDetail();
      });
      tab.id = `project-tab-${tabKey}`;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', String(isActive));
      tab.setAttribute('aria-controls', 'project-tab-panel');
      tab.classList.toggle('is-active', isActive);
      return tab;
    }),
  );

  const panel = document.createElement('div');
  panel.id = 'project-tab-panel';
  panel.className = 'tab-panel';
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', `project-tab-${portfolioState.activeTab}`);
  panel.replaceChildren(
    ...(project.tabs[portfolioState.activeTab] ?? []).map((paragraph) => createTextElement('p', '', paragraph)),
  );

  const highlights = document.createElement('section');
  highlights.className = 'project-highlights';
  highlights.setAttribute('aria-label', 'Project highlights');
  highlights.replaceChildren(
    ...project.highlights.map((highlight) => {
      const detail = document.createElement('details');
      const label = createTextElement('summary', '', highlight.label);
      const body = createTextElement('p', '', highlight.body);
      detail.replaceChildren(label, body);
      return detail;
    }),
  );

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
}

export function openProject(projectId) {
  const project = getProjectById(projectId);
  if (!project) {
    return;
  }

  portfolioState.activeProjectId = projectId;
  portfolioState.activeTab = 'overview';
  portfolioState.activeImageIndex = 0;
  renderProjectDetail();

  if (selectors.projectDialog && !selectors.projectDialog.open) {
    selectors.projectDialog.setAttribute('aria-labelledby', 'dialog-title');
    selectors.projectDialog.showModal();
  }
}

function openLightbox(imageIndex = portfolioState.activeImageIndex) {
  const project = getActiveProject();
  if (!project || !selectors.lightbox || !selectors.lightboxImage) {
    return;
  }

  portfolioState.activeImageIndex = imageIndex;
  const activeImage = project.gallery[portfolioState.activeImageIndex] ?? project.gallery[0];
  selectors.lightboxImage.src = activeImage;
  selectors.lightboxImage.alt = `${project.title} image ${portfolioState.activeImageIndex + 1}`;

  if (!selectors.lightbox.open) {
    selectors.lightbox.showModal();
  }
}

function shiftLightboxImage(step) {
  const project = getActiveProject();
  if (!project) {
    return;
  }

  portfolioState.activeImageIndex = getWrappedImageIndex(project, step);
  renderProjectDetail();
  openLightbox();
}

function bindDialogEvents() {
  selectors.closeDialog?.addEventListener('click', () => selectors.projectDialog?.close());
  selectors.closeLightbox?.addEventListener('click', () => selectors.lightbox?.close());
  selectors.lightboxPrev?.addEventListener('click', () => shiftLightboxImage(-1));
  selectors.lightboxNext?.addEventListener('click', () => shiftLightboxImage(1));
}

function bindMotion() {
  const revealSections = [...document.querySelectorAll('.reveal')];
  if (revealSections.length === 0) {
    return;
  }

  document.body.classList.add('motion-ready');

  if (typeof IntersectionObserver === 'undefined') {
    revealSections.forEach((section) => section.classList.add('is-visible'));
    return;
  }

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, {
    rootMargin: '0px 0px -12% 0px',
    threshold: 0.12,
  });

  revealSections.forEach((section) => revealObserver.observe(section));
}

function init() {
  renderHeroMarquee();
  renderFilters();
  renderProjects();
  renderSkills();
  renderDownloads();
  bindDialogEvents();
  bindMotion();
}

if (typeof document !== 'undefined') {
  init();
}

console.log(`Loaded ${projects.length} projects, ${categories.length} categories, ${skills.length} skills, and ${Object.keys(documents).length} documents.`);
