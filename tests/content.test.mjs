import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { ROOT } from './eval/eval-lib.mjs';
import { checkPairs, checkReferences, extractLocalReferences, checkRuntimeNavigation, checkFrontmatter, checkPack } from './content-lib.mjs';

function fixture(t) {
  const dir = mkdtempSync(path.join(ROOT, '.content-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('pairing checks identities in both directions, not just equal totals', () => {
  assert.deepEqual(checkPairs(['a.md', 'a.en.md']), []);
  assert.equal(checkPairs(['a.md', 'b.en.md']).length, 2);
  assert.equal(checkPairs(['orphan.en.md']).length, 1);
});

function pairedGuides() {
  return new Map([
    ['SKILL.md', '[中文](references/principles.md) [English](references/principles.en.md)'],
    ['SKILL.en.md', '[Guide](references/principles.en.md#start)'],
    ['references/principles.md', '博弈论、GPU 吞吐量与 `detail.md`'],
    ['references/principles.en.md', 'A probabilistic model and GPU performance. See `detail.en.md`.'],
    ['references/detail.md', '正文'], ['references/detail.en.md', 'Text'],
  ]);
}

test('runtime flags retired module names in prose without banning technical subjects', () => {
  const docs = pairedGuides();
  assert.deepEqual(checkRuntimeNavigation(docs), []);
  for (const phrase of ['博弈透镜', '`algorithmic` 透镜', 'GPU 门槛', 'GPU 清单', 'game lens',
    'Use `probabilistic` lenses', 'GPU gate', 'GPU checklist']) {
    docs.set('references/detail.md', phrase);
    assert.ok(checkRuntimeNavigation(docs).some(e => e.includes('retired resource')), phrase);
  }
});

test('English guides need a direct route from the discovered skill and independent language paths', () => {
  const docs = pairedGuides();
  docs.set('SKILL.md', '[中文](references/principles.md) [Other entry](SKILL.en.md)\n```md\n[Example](references/principles.en.md)\n```');
  assert.ok(checkRuntimeNavigation(docs).some(e => e.includes('missing direct route')));
  const wrongLanguage = pairedGuides();
  wrongLanguage.set('references/principles.en.md', '[Detail](detail.md)');
  wrongLanguage.set('references/detail.en.md', '[Self](detail.en.md)');
  assert.deepEqual(checkPairs([...wrongLanguage.keys()]), []);
  assert.ok(checkRuntimeNavigation(wrongLanguage).some(e => e.includes('detail.en.md: unreachable')));
});

test('local Markdown, reference-style and code paths are checked relative to each document', (t) => {
  const root = fixture(t);
  mkdirSync(path.join(root, 'docs'));
  writeFileSync(path.join(root, 'present.md'), 'present');
  writeFileSync(path.join(root, 'with space.md'), 'present');
  assert.deepEqual(checkReferences(root, 'docs/index.md', '[valid](../present.md#heading) `../present.md` [space](<../with space.md>)'), []);
  const errors = checkReferences(root, 'docs/index.md', '[bad](missing.md)\n`other.md`\n[id]: missing-too.md\n[escape](../../README.md)');
  assert.equal(errors.length, 4);
  assert.ok(errors.some((e) => e.includes('escapes repository')));
});

test('examples are excluded without hiding ordinary links or code paths', () => {
  const text = '```md\n[example](missing.md)\n```\n`*.md` `~/.agents/skills/` `real.md`\n[website](https://example.org)';
  const refs = extractLocalReferences(text);
  assert.ok(refs.some((r) => r.ref === 'real.md'));
  assert.ok(!refs.some((r) => r.ref === 'missing.md' || r.ref === '*.md' || r.ref.startsWith('~/')));
});

test('reference-style links require defined labels and respect code examples', (t) => {
  const root = fixture(t);
  writeFileSync(path.join(root, 'present.md'), 'present');
  assert.deepEqual(checkReferences(root, 'index.md', '[target][ Mixed  CASE ]\n[Mixed CASE][]\n[mixed case]: present.md'), []);
  const errors = checkReferences(root, 'index.md', '[target][missing-label]\n[collapsed][]');
  assert.equal(errors.length, 2);
  assert.ok(errors.every((error) => error.includes('undefined reference label')));
  assert.deepEqual(checkReferences(root, 'index.md', '`[target][missing-label]`\n```md\n[target][missing]\n```\n[v] [ordinary text]'), []);
});

test('frontmatter rejects prefix bytes, missing fields, duplicates and missing delimiter', () => {
  const valid = '---\nname: router\ndescription: Routes math research\n---\nBody';
  assert.deepEqual(checkFrontmatter('SKILL.md', valid), []);
  for (const text of ['\ufeff' + valid, 'prefix\n' + valid, valid.replace('name: router\n', ''),
    valid.replace('name: router', 'name: router\nname: duplicate'), '---\nname: router\ndescription: missing end', '---\nname: router\ndescription: |\n---\nBody', valid.replace('name: router', 'name: [router]'), valid.replace('Routes math research', 'invalid: plain scalar'), valid.replace('Routes math research', '[list, not, text]')]) {
    assert.ok(checkFrontmatter('SKILL.md', text).length);
  }
});

test('frontmatter descriptions must decode to nonempty strings and entry names must match', () => {
  const frontmatter = (description) => `---\nname: math-research-activator\ndescription: ${description}\n---\nBody`;
  for (const scalar of ['123', '1.5', '-2e3', '0xFF', '1_000', '.inf', 'null', 'false', '""', "'  '", '"\\u0020"', '# empty comment', '', '|\n  \n  ']) {
    assert.ok(checkFrontmatter('SKILL.md', frontmatter(scalar)).length, scalar);
  }
  for (const scalar of ['"123"', "'1.5'", "'It''s math'", '|\n\n  Routes research', '>\n  Routes research']) {
    assert.deepEqual(checkFrontmatter('SKILL.md', frontmatter(scalar)), [], scalar);
  }
  assert.ok(checkFrontmatter('SKILL.md', '---\ndescription:\nname: router\n---').length);
  assert.deepEqual(checkFrontmatter('SKILL.md', frontmatter('Routes research'), 'math-research-activator'), []);
  assert.ok(checkFrontmatter('SKILL.md', frontmatter('Routes research'), 'another-router').length);
});

test('package checks use exact JSON paths, reject missing resources and PDFs', () => {
  const result = (paths) => [{ files: paths.map((p) => ({ path: p })) }];
  assert.deepEqual(checkPack(result(['SKILL.md']), ['SKILL.md']), []);
  assert.ok(checkPack(result(['renamed-SKILL.md']), ['SKILL.md']).length);
  for (const forbidden of ['references/book.PDF', 'math_book/input.md', 'extra/entry.md', 'skills/math-research-activator/stray.md', 'tests/eval/cases.jsonl']) {
    assert.ok(checkPack(result(['SKILL.md', forbidden]), ['SKILL.md']).length, forbidden);
  }
  assert.ok(checkPack('total files: success', []).length);
});

test('each specialist index must list its own notes and book digests even if linked elsewhere', () => {
  const docs = pairedGuides();
  const index = 'knowledge-base/cryptography/index.md';
  const note = 'knowledge-base/cryptography/note.md';
  const book = 'references/books/digest.md';
  docs.set('SKILL.md', docs.get('SKILL.md') + ' [index](' + index + ') [note](' + note + ') [book](' + book + ')');
  docs.set(note, 'note');
  docs.set(book, 'book');
  docs.set(index, 'Nothing linked.');
  assert.deepEqual(checkRuntimeNavigation(docs), [note, book].map(file => `${index}: missing link to ${file}`));
  docs.set(index, '`note.md` [book](../../references/books/digest.md)');
  assert.deepEqual(checkRuntimeNavigation(docs), []);
});
