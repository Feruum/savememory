export type GameOutcome = 'win' | 'loss'
export type GameReport = (message: string, outcome?: GameOutcome) => void

/** Mount one self-contained mini-game. Its disposer stops all work on exit. */
export type ReferenceGame = {
  id: number
  name: string
  desc: string
  how: string
  mount(root: HTMLElement, report: GameReport): void | (() => void)
}
