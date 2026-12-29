import Papa from 'papaparse'
import profileCsv from '../data/profiles.csv?raw'
import attributeCsv from '../data/attributes.csv?raw'

interface Entry {
  id: string
  name: string
  origin: 'original' | 'added'
}

export interface Attribute extends Entry {
  domain: string
  definition: string
  example_task: string
}

interface ProfileRow extends Entry {
  group: string
  kind: string
  scope: string
  research_question: string
  focus_attributes: string
  background_url: string
}

export interface Profile extends ProfileRow {
  focus: Attribute[]
}

export function parseCsv<T>(source: string) {
  const { data, errors } = Papa.parse<T>(source, { header: true, skipEmptyLines: true })
  if (errors.length) throw new Error(errors[0].message)
  return data
}

export function read<T extends { id: string }>(source: string) {
  return parseCsv<T>(source).sort((a, b) => a.id.localeCompare(b.id))
}

export const attributes = read<Attribute>(attributeCsv)
export const findAttribute = (id: string) => attributes.find(a => a.id === id)
export const profiles: Profile[] = read<ProfileRow>(profileCsv).map(row => ({
  ...row,
  focus: row.focus_attributes.split(/\s+/).map(id => {
    const attribute = findAttribute(id)
    if (!attribute) throw new Error(`Unknown attribute ${id} for ${row.id}`)
    return attribute
  }),
}))
export const findProfile = (id: string) => profiles.find(p => p.id === id)
export const domains = [...new Set(attributes.map(a => a.domain))]
export const groups = [...new Set(profiles.map(p => p.group))]
export const kinds = [...new Set(profiles.map(p => p.kind))].sort()
export const repository = 'https://github.com/jaredreser/Adaptive-Neurodiversity-Lab'

export function normalize(s: string) {
  return s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

// Search each term across fields, including the proposed measures on each profile.
export function matches(entry: Profile | Attribute, query: string) {
  const exactId = query.trim().toUpperCase()
  if (/^[PA]\d{3}$/.test(exactId) && exactId[0] === entry.id[0]) return entry.id === exactId
  const index = 'focus' in entry
    ? [entry.group, entry.kind, entry.scope, entry.research_question, ...entry.focus.flatMap(a => [a.name, a.id])]
    : [entry.domain, entry.definition, entry.example_task]
  const text = normalize([entry.id, entry.name, ...index].join(' '))
  return normalize(query).split(' ').every(word => text.includes(word))
}

export function sourceName(profile: Profile) {
  const { hostname, pathname } = new URL(profile.background_url)
  if (hostname === 'pubmed.ncbi.nlm.nih.gov') return 'PubMed · ' + pathname.split('/')[1]
  return hostname.replace(/^www\./, '')
}
