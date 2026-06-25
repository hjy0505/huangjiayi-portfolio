import test from 'node:test';
import assert from 'node:assert/strict';
import { getProjectById, getProjectsByCategory } from '../src/app.js';
import { categories, documents, projects, skills } from '../src/data/projects.js';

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
  assert.equal(documents.portfolio.label, '在线查看作品集');
  assert.match(documents.portfolio.href, /^public\/assets\/documents\/.+\.pdf$/);
  assert.equal(documents.portfolio.description, '在线查看完整作品集 PDF');
  assert.equal(documents.resume.label, '在线查看简历');
  assert.match(documents.resume.href, /^public\/assets\/documents\/.+\.pdf$/);
  assert.equal(documents.resume.description, '在线查看品牌视觉设计实习简历 PDF');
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

test('skills link to existing category ids', () => {
  const categoryIds = new Set(categories.map((category) => category.id));
  for (const skill of skills) {
    assert.ok(categoryIds.has(skill.category), `${skill.label} has invalid category`);
  }
});

test('skills include the exact required label and category map', () => {
  assert.deepEqual(skills.map((skill) => [skill.label, skill.category]), [
    ['品牌视觉', 'brand'],
    ['包装设计', 'brand'],
    ['海报版式', 'poster'],
    ['AI 辅助视觉', 'ai'],
    ['活动视觉', 'h5'],
    ['手绘基础', 'drawing'],
  ]);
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
