import test from 'node:test'
import assert from 'node:assert/strict'
import { games01, bonus01 } from '../src/reference/games01.ts'
import { games06, bonus06 } from '../src/reference/games06.ts'
import { games11, bonus11 } from '../src/reference/games11.ts'
import { games16, bonus16 } from '../src/reference/games16.ts'
import { readProgress, recordWin, setFavorite } from '../src/reference/progress.ts'

const original = [...games01, ...games06, ...games11, ...games16]
const bonus = [...bonus01, ...bonus06, ...bonus11, ...bonus16]
const games = [...original, ...bonus]
const ids = new Set(games.map(g => g.id))
const sequence = (start, end) => Array.from({length: end-start+1}, (_,i) => start+i)

test('Catalogue preserves all 20 original IDs and adds 12 distinct games', () => {
  assert.deepEqual(original.map(g=>g.id), sequence(1,20))
  assert.deepEqual(bonus.map(g=>g.id), sequence(21,32))
  assert.equal(new Set(games.map(game => game.name)).size, 32)
})

test('Each game has a title, description, controls and mount function', () => {
  for (const { name, desc, how, mount } of games) {
    assert.ok(name.trim() && desc.trim() && how.trim(), name)
    assert.equal(typeof mount, 'function', name)
  }
})

test('Progress is resilient to malformed saves, duplicates and invalid IDs', () => {
  for (const bad of [null, 'null', '{', 'false', '[]']) {
    assert.deepEqual(readProgress(bad,ids), {won:[],favorites:[],last:null})
  }
  assert.deepEqual(readProgress('{"won":[4,4,32,200,"4"],"favorites":[22,22,null],"last":900}',ids),
     {won:[4,32],favorites:[22],last:null})
  assert.equal(readProgress('{"last":30}',ids).last,30)
})

test('Favourite toggles are reversible and repeat wins are counted once', () => {
  const initial=readProgress(null,ids)
  const favorited=setFavorite(initial,7)
  assert.deepEqual(initial.favorites,[])
  assert.deepEqual(favorited.favorites,[7])
  assert.deepEqual(setFavorite(favorited,7),initial)
  assert.deepEqual(recordWin(recordWin(initial,2),2).won,[2])
})
