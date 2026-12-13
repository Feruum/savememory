export type Route = 'walk' | 'bus'
export const story = {
  meet: [
    ['Мади', 'Сая! Я тебе кое-что покажу.'],
    ['Сая', 'У нас пять минут до последнего автобуса…'],
    ['Мади', 'Хватит. Слышишь, как поёт город?'],
    ['Сая', 'Это же просто фонари.'],
    ['Мади', 'А ты попробуй зажечь их в том же порядке.']
  ],
  after: [
    ['Сая', 'Я знаю эту мелодию! Ты её сегодня весь день напевал.'],
    ['Мади', 'Ага. Хотел, чтобы у этого вечера была своя песня.'],
    ['Сая', 'Смотри, наш автобус.'],
    ['Мади', 'Что скажешь, Сая?']
  ],
  walk: [
    ['Сая', 'Давай пешком. Здесь так красиво.'],
    ['Мади', 'Тогда пойдём длинной дорогой?'],
    ['Сая', 'Я как раз хотела попросить ещё пять минут.']
  ],
  bus: [
    ['Сая', 'Давай проедем вместе хотя бы одну остановку.'],
    ['Мади', 'А если я случайно пропущу свою?'],
    ['Сая', 'Я тебя не разбужу.']
  ]
} as const

export const songs = [[0, 2, 1], [1, 0, 2, 1], [0, 1, 2, 1, 0]]
export function answer(round: number, cursor: number, key: number) {
  const sequence = songs[round]
  if (sequence[cursor] !== key) return 'retry'
  if (cursor + 1 < sequence.length) return 'next'
  return round + 1 === songs.length ? 'finish' : 'round'
}
export type Phase = 'approach'|'meet'|'music'|'after'|'choice'|Route|'end'
export type Save = {phase:Phase, line:number, round:number, route?:Route, boy:boolean}
export function initial():Save {return {phase:'approach',line:0,round:0,boy:false}}
export function resume(raw: string | null):Save {
  try {
    const s = JSON.parse(raw ?? 'null')
    if (!s || typeof s.phase!=='string'|| !['approach','meet','music','after','choice','walk','bus','end'].includes(s.phase)) return initial()
    if (!Number.isInteger(s.round)||!songs[s.round]||typeof s.boy!=='boolean') return initial()
    if (!Number.isInteger(s.line)||s.line<0) return initial()
    if (s.phase in story && !story[s.phase as keyof typeof story][s.line]) return initial()
    if (s.phase==='end' && !['walk','bus'].includes(s.route)) return initial()
    if (s.phase==='walk'||s.phase==='bus') s.route=s.phase
    return s
  } catch {return initial()}
}
