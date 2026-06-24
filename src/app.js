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

  const featuredProjects = projects.slice(0, 4);
  selectors.heroMarquee.replaceChildren(
    ...featuredProjects.map((project) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'marquee-card';
      card.dataset.projectId = project.id;
      card.setAttribute('aria-label', `View ${project.title}`);
      card.innerHTML = `<img src="${project.cover}" alt="${project.title} cover">`;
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
          <img src="${project.cover}" alt="${project.title} cover">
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
      link.download = '';
      link.textContent = documentLink.label;
      link.setAttribute('aria-label', documentLink.description);
      return link;
    }),
  );
}

export function openProject(projectId) {
  portfolioState.activeProjectId = projectId;
  portfolioState.activeTab = 'overview';
  portfolioState.activeImageIndex = 0;

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('portfolio:open-project', { detail: { projectId } }));
  }
}

function init() {
  renderHeroMarquee();
  renderFilters();
  renderProjects();
  renderSkills();
  renderDownloads();
}

if (typeof document !== 'undefined') {
  init();
}

console.log(`Loaded ${projects.length} projects, ${categories.length} categories, ${skills.length} skills, and ${Object.keys(documents).length} documents.`);
