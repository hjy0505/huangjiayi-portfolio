import test from 'node:test';
import assert from 'node:assert/strict';
import { getProjectById, getProjectsByCategory } from '../src/app.js';
import { categories, documents, projects, skills } from '../src/data/projects.js';

const requiredProjectIds = [
  'fanzai-coffee',
  'qingyun',
  'three-squirrels',
  'poster-series',
  'ai-visual-practice',
  'wahaha-h5',
  'drawing-coursework',
];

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

test('projects have complete interactive detail data', () => {
  assert.equal(projects.length, 7);
  const categoryIds = new Set(categories.map((category) => category.id));
  const projectIds = new Set();

  for (const project of projects) {
    assert.ok(project.id);
    assert.ok(!projectIds.has(project.id), `${project.id} is duplicated`);
    projectIds.add(project.id);
    assert.ok(project.title);
    assert.ok(project.category);
    assert.ok(categoryIds.has(project.category), `${project.id} has invalid category`);
    assert.ok(Array.isArray(project.tags), `${project.id} tags must be an array`);
    assert.ok(project.tags.length > 0, `${project.id} needs tags`);
    assert.ok(project.summary);
    assert.ok(project.role);
    assert.ok(project.year);
    assert.ok(project.cover);
    assert.ok(project.gallery.length >= 2, `${project.id} needs gallery images`);
    assert.ok(project.tabs.overview.length > 0);
    assert.ok(project.tabs.process.length > 0);
    assert.ok(project.tabs.outcome.length > 0);
    assert.ok(project.highlights.length >= 1);
    for (const highlight of project.highlights) {
      assert.ok(highlight.label, `${project.id} highlight needs label`);
      assert.ok(highlight.body, `${project.id} highlight needs body`);
    }
  }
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

  assert.equal(allProjects.length, 7);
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
