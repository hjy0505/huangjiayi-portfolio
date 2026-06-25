import test from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getProjectById, getProjectsByCategory } from '../src/app.js';
import { categories, documents, projects, skills } from '../src/data/projects.js';

const testDirectory = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(testDirectory, '..');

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

async function assertExistingAsset(relativePath, label) {
  assert.equal(typeof relativePath, 'string', `${label} path must be a string`);
  assert.ok(relativePath.length > 0, `${label} path must not be empty`);

  const absolutePath = resolve(projectRoot, relativePath);
  const projectRootPrefix = projectRoot.endsWith(sep) ? projectRoot : `${projectRoot}${sep}`;
  assert.ok(
    absolutePath === projectRoot || absolutePath.startsWith(projectRootPrefix),
    `${label} path escapes project root: ${relativePath}`,
  );

  try {
    await access(absolutePath);
  } catch {
    assert.fail(`${label} file is missing: ${relativePath} (${absolutePath})`);
  }
}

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
  assert.deepEqual(Object.keys(documents), ['portfolio', 'resume']);

  for (const [documentId, document] of Object.entries(documents)) {
    assert.equal(typeof document.label, 'string', `${documentId} label must be a string`);
    assert.ok(document.label.length > 0, `${documentId} label must not be empty`);
    assert.match(document.href, /^public\/assets\/documents\/.+\.pdf$/, `${documentId} href must point to a PDF`);
    assert.equal(typeof document.description, 'string', `${documentId} description must be a string`);
    assert.ok(document.description.length > 0, `${documentId} description must not be empty`);
  }
});

test('projects include the exact required project ids in order', () => {
  assert.deepEqual(projects.map((project) => project.id), requiredProjectIds);
});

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

test('portfolio data references existing local assets', async () => {
  for (const [documentId, document] of Object.entries(documents)) {
    await assertExistingAsset(document.href, `documents.${documentId}.href`);
  }

  for (const project of projects) {
    await assertExistingAsset(project.cover, `${project.id}.cover`);
    await assertExistingAsset(project.heroImage, `${project.id}.heroImage`);

    for (const [imageIndex, imagePath] of project.gallery.entries()) {
      await assertExistingAsset(imagePath, `${project.id}.gallery[${imageIndex}]`);
    }

    for (const [sectionIndex, section] of project.sections.entries()) {
      for (const [imageIndex, imagePath] of section.images.entries()) {
        await assertExistingAsset(imagePath, `${project.id}.sections[${sectionIndex}].images[${imageIndex}]`);
      }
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

test('quansheng baiyu project uses the correct Chinese brand name', () => {
  const project = getProjectById('quansheng-baiyu');

  assert.equal(project.title, '泉生白玉品牌包装视觉');
  assert.match(project.summary, /泉生/);
  assert.doesNotMatch(project.title, /泉笙/);
  assert.doesNotMatch(project.summary, /泉笙/);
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

test('skills link to existing category ids', () => {
  const categoryIds = new Set(categories.map((category) => category.id));
  for (const skill of skills) {
    assert.ok(skill.label, 'skill label must not be empty');
    assert.ok(categoryIds.has(skill.category), `${skill.label} has invalid category`);
  }
});

test('skills cover the portfolio capability categories', () => {
  const skillCategories = new Set(skills.map((skill) => skill.category));
  const expectedSkillCategories = categories
    .map((category) => category.id)
    .filter((categoryId) => categoryId !== 'all');

  for (const categoryId of expectedSkillCategories) {
    assert.ok(skillCategories.has(categoryId), `skills need coverage for ${categoryId}`);
  }
});

test('getProjectsByCategory returns a copy for all projects', () => {
  const allProjects = getProjectsByCategory('all');

  assert.equal(allProjects.length, 9);
  assert.notEqual(allProjects, projects);
  assert.deepEqual(allProjects, projects);
});

test('getProjectsByCategory filters real and unknown categories', () => {
  const brandProjects = getProjectsByCategory('brand');

  assert.ok(brandProjects.length > 0);
  assert.ok(brandProjects.every((project) => project.category === 'brand'));
  assert.deepEqual(getProjectsByCategory('unknown'), []);
});

test('getProjectById returns matching project or undefined', () => {
  const project = getProjectById('fanzai-coffee');

  assert.equal(project.id, 'fanzai-coffee');
  assert.equal(getProjectById('unknown'), undefined);
});
