import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('idea review cases preserve distinct prompts, follow-ups and private review checks', () => {
  const cases = JSON.parse(readFileSync(new URL('./cases.json', import.meta.url), 'utf8'));
  assert.ok(Array.isArray(cases));
  const expected = Array.from({ length: 14 }, (_, i) => 'I' + String(i + 1).padStart(2, '0'));
  assert.deepEqual(cases.map(c => c.id).sort(), expected);
  const prompts = new Set();
  for (const { id, turns, checks } of cases) {
    for (const items of [turns, checks]) {
      assert.ok(Array.isArray(items) && items.length > 0, id);
      assert.ok(items.every(value => typeof value === 'string' && value.trim()), id);
    }
    for (const turn of turns) {
      const key = turn.trim().replace(/\s+/g, ' ');
      assert.ok(!prompts.has(key), id + ' repeats a prompt');
      prompts.add(key);
    }
  }
  assert.ok(cases.some(c => c.turns.length > 1));
});
