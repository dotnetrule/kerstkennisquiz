import test from 'node:test'
import assert from 'node:assert/strict'
import { categories } from './questions.js'

test('elke vraag is geldige multiple choice met een uniek, doorlopend nummer', () => {
  const all = categories.flatMap((c) => c.questions)
  const numbers = all.map((q) => q.number).sort((a, b) => a - b)
  assert.deepEqual(numbers, all.map((_, i) => i + 1))
  assert.equal(new Set(all.map((q) => q.text)).size, all.length)
  for (const q of all) {
    assert.equal(new Set(q.options).size, 4, `vraag ${q.number}: 4 verschillende opties`)
    assert.ok(q.options.every(Boolean) && q.options.includes(q.answer), `vraag ${q.number}`)
    assert.match(q.source.url, /^https:\/\/(nl\.wikipedia|en\.wikipedia|en\.wiktionary)\.org\/wiki\/.+/)
  }
})
