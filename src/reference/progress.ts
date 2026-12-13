export type GalleryProgress = { won: number[]; favorites: number[]; last: number | null }
export const progressKey = '12month.reference.progress.v1'

export function readProgress(raw: string | null, allowed: ReadonlySet<number>): GalleryProgress {
  const empty = { won: [], favorites: [], last: null }
  try {
    const value = JSON.parse(raw ?? 'null')
    if (!value || typeof value !== 'object') return empty
    const ids = (a: unknown): number[] => Array.isArray(a)
      ? [...new Set(a.filter((id): id is number => typeof id === 'number' && allowed.has(id)))]
      : []
    return {
      won: ids(value.won),
      favorites: ids(value.favorites),
      last: typeof value.last === 'number' && allowed.has(value.last) ? value.last : null,
    }
  } catch {
    return empty
  }
}

export function setFavorite(progress: GalleryProgress, id: number): GalleryProgress {
  const favorites = progress.favorites.includes(id) ? progress.favorites.filter(x => x !== id) : [...progress.favorites, id]
  return { ...progress, favorites }
}

export function recordWin(progress: GalleryProgress, id: number): GalleryProgress {
  return progress.won.includes(id) ? progress : { ...progress, won: [...progress.won, id] }
}
