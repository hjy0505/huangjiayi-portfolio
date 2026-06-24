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
