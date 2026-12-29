import { useMemo, useSyncExternalStore } from 'react'
import { findAttribute, findProfile, profiles, type Profile } from './catalog'

export const pages = {
  profiles: 'Profiles',
  attributes: 'Attributes',
  compare: 'Compare',
  ratings: 'Ratings',
  evidence: 'Evidence',
  models: 'Models',
  about: 'About',
}
export type Page = keyof typeof pages

export function publicLink(fragment: string) {
  const root = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href
  return (root || location.href.split('#')[0]) + fragment
}

function route(hash = location.hash) {
  const [path, query] = hash.slice(2).split('?')
  const [page, left, right] = path.split('/')
  const params = new URLSearchParams(query)
  const detail = params.get('detail') || ''
  const first = findProfile(left) || profiles[0]
  const other = findProfile(right)
  const second = other && other !== first ? other : profiles.find(p => p !== first)!
  return {
    page: Object.hasOwn(pages, page) ? page as Page : 'profiles',
    params,
    detail: findProfile(detail) || findAttribute(detail),
    pair: [first, second] as [Profile, Profile],
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => location.hash)
  return useMemo(() => route(hash), [hash])
}

export function compareHref(a: Profile, b: Profile, options?: { measure?: string | null, interpretations?: boolean }) {
  const params = new URLSearchParams()
  if (options?.measure) params.set('measure', options.measure)
  if (options?.interpretations) params.set('interpretations', 'open')
  return `#/compare/${a.id}/${b.id}` + (params.size ? '?' + params : '')
}

export function updatedHash(changes: Record<string, string>) {
  const params = route().params
  for (const [key, value] of Object.entries(changes)) {
    if (value) params.set(key, value)
    else params.delete(key)
  }
  const path = location.hash.split('?')[0] || '#/profiles'
  return path + (params.size ? '?' + params : '')
}

export function updateFilters(changes: Record<string, string>) {
  history.replaceState(null, '', updatedHash(changes))
  window.dispatchEvent(new Event('hashchange'))
}

// A detail can link to another detail. Back steps through them, close returns to the catalog.
export function openDetail(id: string) {
  const parent = route().detail
  if (parent && !history.state?.depth) {
    // When opened from a shared URL, create a catalog entry to return to.
    const link = location.hash
    history.replaceState(null, '', updatedHash({ detail: '' }))
    history.pushState({ depth: 1 }, '', link)
  }
  history.pushState({ depth: (history.state?.depth || 0) + 1, parent: parent?.id }, '', updatedHash({ detail: id }))
  window.dispatchEvent(new Event('hashchange'))
}

export function closeDetail() {
  if (history.state?.depth) history.go(-history.state.depth)
  else updateFilters({ detail: '' })
}
