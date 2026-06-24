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
