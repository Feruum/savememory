import {games01, bonus01} from './games01'
import {games06, bonus06} from './games06'
import {games11, bonus11} from './games11'
import {games16, bonus16} from './games16'
import {progressKey, readProgress, recordWin, setFavorite} from './progress'
import type {ReferenceGame} from './types'

const all = [...games01, ...games06, ...games11, ...games16, ...bonus01, ...bonus06, ...bonus11, ...bonus16].sort((a, b) => a.id - b.id)
const byId = new Map(all.map((game, index) => [game.id, index]))
const ids = new Set(byId.keys())
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const catalog = $('catalog'), view = $('gameView'), stage = $('gameStage')
const grid = $('gameGrid'), title = $('gameName'), result = $('gameResult')
const search = $<HTMLInputElement>('gameSearch')
const last = $<HTMLButtonElement>('continueGame'), random = $<HTMLButtonElement>('randomGame')
const filters = Array.from($('scope').querySelectorAll<HTMLButtonElement>('[data-filter]'))
const cards = new Map<number, { wrapper: HTMLElement, button: HTMLButtonElement, star: HTMLButtonElement, win: HTMLElement }>()
const themes = ['route', 'quest', 'kitchen', 'studio']
const groupIndex = (id: number) => id <= 20 ? Math.floor((id - 1) / 5) : Math.floor((id - 21) / 3)
const theme = (id: number) => themes[groupIndex(id)] ?? 'studio'
const groups = ['Дороги и меткость', 'Приключения', 'Спорт и кухня', 'Уют и творчество']
const group = (id: number) => groups[groupIndex(id)] ?? 'Мини-игра'
const norm = (s: string) => s.toLocaleLowerCase('ru').replaceAll('ё', 'е').trim()
let filter = 'all', active = -1, generation = 0, cleanup: (() => void) | undefined
let progress = readProgress(null, ids)
try { progress = readProgress(localStorage.getItem(progressKey), ids) } catch {}
function saveProgress() {
  try { localStorage.setItem(progressKey, JSON.stringify(progress)) } catch {}
}
function refresh() {
  const q = norm(search.value)
  const won = new Set(progress.won), favorites = new Set(progress.favorites)
  let count = 0
  for (const game of all) {
    const ui = cards.get(game.id)!
    const isFavorite = favorites.has(game.id)
    const matchesScope = filter === 'all' || (filter === 'original' && game.id <= 20) ||
      (filter === 'new' && game.id > 20) || (filter === 'favorites' && isFavorite)
    ui.wrapper.hidden = !matchesScope || !norm(game.name + ' ' + game.desc + ' ' + group(game.id)).includes(q)
    if (!ui.wrapper.hidden) count++
    ui.star.textContent = isFavorite ? '★' : '☆'
    ui.star.setAttribute('aria-pressed', String(isFavorite))
    ui.star.setAttribute('aria-label', (isFavorite ? 'Убрать из избранного: ' : 'В избранное: ') + game.name)
    ui.win.hidden = !won.has(game.id)
  }
  for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === filter))
  $('noMatches').hidden = count !== 0
  random.disabled = count === 0
  $('progressSummary').textContent = `Пройдено ${won.size} из ${all.length} · В избранном ${favorites.size}`
  if (progress.last === null) last.hidden = true
  else {
    last.hidden = false
    last.textContent = 'Последняя: ' + all[byId.get(progress.last)!].name
  }
  const game = all[active]
  if (game) {
    const isFavorite = favorites.has(game.id)
    const favorite = $('gameFavorite')
    $('favoriteIcon').textContent = isFavorite ? '★' : '☆'
    $('favoriteLabel').textContent = isFavorite ? ' В избранном' : ' В избранное'
    favorite.setAttribute('aria-label', isFavorite ? 'Убрать из избранного' : 'В избранное')
    favorite.title = isFavorite ? 'Убрать из избранного' : 'В избранное'
    favorite.setAttribute('aria-pressed', String(isFavorite))
  }
}
function changeFavorite(id: number) {
  progress = setFavorite(progress, id)
  saveProgress()
  refresh()
}
function unmount() {
  generation++
  try { cleanup?.() } catch (error) { console.error(error) }
  finally { cleanup = undefined; stage.replaceChildren() }
}
function updateUrl(game?: ReferenceGame) {
  const url = new URL(location.href)
  url.hash = game ? 'game-' + game.id : ''
  if (url.href !== location.href) history.pushState(null, '', url)
}
function openGame(index: number, writeUrl = true) {
  if (!all.length) return
  const normalized = (index + all.length) % all.length
  const game = all[normalized]
  unmount()
  active = normalized
  progress = {...progress, last: game.id}
  saveProgress()
  refresh()
  if (writeUrl) updateUrl(game)
  catalog.hidden = true
  view.hidden = false
  document.body.classList.add('reference-playing')
  title.textContent = game.name
  $('gameNumber').textContent = `${String(game.id).padStart(2, '0')} / ${all.length} · ${group(game.id)}${game.id > 20 ? ' · НОВАЯ' : ''}`
  $('gameHow').textContent = game.how
  result.textContent = ''
  delete result.dataset.outcome
  stage.dataset.theme = theme(game.id)
  const mount = document.createElement('div')
  mount.className = 'reference-mount'
  stage.append(mount)
  const token = generation
  try {
    cleanup = game.mount(mount, (text, outcome) => {
      if (token !== generation) return
      if (text !== result.textContent) result.textContent = text
      if (outcome) result.dataset.outcome = outcome
      else if (!text) delete result.dataset.outcome
      if (outcome === 'win') {
        progress = recordWin(progress, game.id)
        saveProgress()
        refresh()
      }
    }) || undefined
  } catch (error) {
    result.textContent = 'Не удалось запустить игру. Попробуй начать заново.'
    console.error(error)
  }
  title.focus({preventScroll: true})
  window.scrollTo(0, 0)
}
function showCatalog(writeUrl = true) {
  const previous = all[active]
  unmount()
  active = -1
  if (writeUrl) updateUrl()
  view.hidden = true
  document.body.classList.remove('reference-playing')
  catalog.hidden = false
  if (previous) {
    const ui = cards.get(previous.id)
    if (ui && !ui.wrapper.hidden) ui.button.focus()
    else search.focus()
  }
}
function syncLocation() {
  const raw = /^#game-(\d+)$/.exec(location.hash)?.[1]
  const index = raw ? byId.get(Number(raw)) : undefined
  if (index !== undefined) {
    if (index !== active) openGame(index, false)
  } else if (active >= 0) showCatalog(false)
}
for (const game of all) {
  const wrapper = document.createElement('article')
  wrapper.className = 'reference-tile'
  wrapper.dataset.theme = theme(game.id)
  const card = document.createElement('button')
  card.type = 'button'
  card.className = 'reference-card'
  card.dataset.gameId = String(game.id)
  const kicker = document.createElement('span')
  kicker.className = 'eyebrow'
  kicker.textContent = `${String(game.id).padStart(2, '0')} · ${game.id > 20 ? 'НОВАЯ · ' : ''}${group(game.id)}`
  const heading = document.createElement('strong')
  heading.textContent = game.name
  const description = document.createElement('span')
  description.className = 'reference-description'
  description.textContent = game.desc
  const win = document.createElement('span')
  win.className = 'reference-win'
  win.textContent = '✓ Пройдено'
  win.hidden = true
  const star = document.createElement('button')
  star.type = 'button'
  star.className = 'reference-star'
  star.onclick = () => {
    changeFavorite(game.id)
    if (wrapper.hidden) filters.find(b => b.dataset.filter === 'favorites')?.focus()
  }
  card.append(kicker, heading, description, win)
  card.onclick = () => openGame(byId.get(game.id)!)
  wrapper.append(card, star)
  grid.append(wrapper)
  cards.set(game.id, {wrapper, button: card, star, win})
}
for (const button of filters) button.onclick = () => { filter = button.dataset.filter!; refresh() }
search.oninput = refresh
last.onclick = () => { if (progress.last !== null) openGame(byId.get(progress.last)!) }
random.onclick = () => {
  const visible = all.filter(g => !cards.get(g.id)!.wrapper.hidden)
  const unplayed = visible.filter(g => !progress.won.includes(g.id))
  const candidates = unplayed.length ? unplayed : visible
  if (candidates.length) openGame(byId.get(candidates[Math.floor(Math.random()*candidates.length)].id)!)
}
$('toCatalog').onclick = () => showCatalog()
$('previous').onclick = () => openGame(active - 1)
$('next').onclick = () => openGame(active + 1)
$('restart').onclick = () => openGame(active, false)
$('gameFavorite').onclick = () => { if (active >= 0) changeFavorite(all[active].id) }
window.addEventListener('popstate', syncLocation)
window.addEventListener('hashchange', syncLocation)
window.addEventListener('pagehide', unmount)
window.addEventListener('pageshow', event => {
  if (event.persisted && active >= 0) openGame(active, false)
})
refresh()
syncLocation()
