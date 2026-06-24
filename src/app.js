import { categories, documents, projects, skills } from './data/projects.js';

export const portfolioState = {
  activeCategory: 'all',
  activeProjectId: null,
  activeTab: 'overview',
  activeImageIndex: 0,
};

export function getProjectsByCategory(categoryId) {
  if (categoryId === 'all') {
    return [...projects];
  }
  return projects.filter((project) => project.category === categoryId);
}

export function getProjectById(projectId) {
  return projects.find((project) => project.id === projectId);
}

console.log(`Loaded ${projects.length} projects, ${categories.length} categories, ${skills.length} skills, and ${Object.keys(documents).length} documents.`);
