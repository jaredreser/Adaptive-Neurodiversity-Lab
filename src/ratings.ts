import Papa from 'papaparse'
import csv from '../data/ratings.csv?raw'
import coverageCsv from '../data/pair_coverage.csv?raw'
import { attributes, domains, findAttribute, findProfile, groups, normalize, parseCsv, profiles, type Attribute, type Profile } from './catalog'
import { byNote, cell, topics, type Study } from './evidence'

export const basisNames = {
  R: 'Research-supported direction',
  I: 'Indirect estimate',
  S: 'Speculative judgment',
}
export type Basis = keyof typeof basisNames
export type Scope = 'research' | 'indirect' | 'all'
export const fullGrid = 'All 72 attributes'

interface RatingRow {
  profile_id: string
  attribute_id: string
  score: string
  basis: Basis
  hypothesis: 'reference' | 'selection' | 'direction'
  rationale: string
  note_ids: string
}

export interface Rating extends RatingRow {
  id: string
  profile: Profile
  attribute: Attribute
  sources: Study[]
}

const index = new Map<string, Rating>()
export const ratings = parseCsv<RatingRow>(csv).map(row => {
  const profile = findProfile(row.profile_id)
  const attribute = findAttribute(row.attribute_id)
  const id = row.profile_id + '-' + row.attribute_id
  if (!profile || !attribute || index.has(id)) throw new Error('Invalid rating ' + id)
  const sources = row.note_ids ? row.note_ids.split(' ').map(key => {
    const note = byNote.get(key)
    if (!note || note.profile !== profile ||
      (row.basis === 'R' && (note.attribute !== attribute || note.fit !== 'direct'))) {
      throw new Error('Invalid rating source ' + key)
    }
    return note
  }) : []
  const entry = { ...row, id, profile, attribute, sources }
  index.set(id, entry)
  return entry
})
if (index.size !== profiles.length * attributes.length) throw new Error('Incomplete ratings matrix')

export const counts = {
  R: ratings.filter(r => r.basis === 'R').length,
  I: ratings.filter(r => r.basis === 'I').length,
  S: ratings.filter(r => r.basis === 'S').length,
}

const pairs = parseCsv<{ both_r: string, both_r_or_i: string }>(coverageCsv)
export const overlap = {
  csv: coverageCsv,
  total: pairs.length,
  research: pairs.filter(p => +p.both_r > 0).length,
  indirect: pairs.filter(p => +p.both_r_or_i > 0).length,
  maximum: Math.max(...pairs.map(p => +p.both_r)),
}

export function ratingAt(p: Profile, a: Attribute) {
  return index.get(p.id + '-' + a.id)!
}

export function included(r: Rating, scope: Scope) {
  return scope === 'all' || r.basis === 'R' || (scope === 'indirect' && r.basis === 'I')
}

export function prediction(r: Rating) {
  return r.hypothesis === 'reference' ? 'Similar to reference' : +r.score > 5 ? 'Above reference' : 'Below reference'
}

export interface RatingRowView {
  entry: Profile | Attribute
  cells: (Rating | undefined)[]
}

// Each row has one stable identity. A hidden score is missing from the view,
// including from overlap counts and downloads of the current view.
export function ratingView(params: URLSearchParams) {
  const scope: Scope = params.get('scope') === 'all' ? 'all' : params.get('scope') === 'indirect' ? 'indirect' : 'research'
  const first = findProfile(params.get('profile') || '')
  const other = findProfile(params.get('with') || '')
  const second = first && first !== other ? other : undefined
  const attribute = !first ? findAttribute(params.get('attribute') || '') : undefined
  const mode = first ? 'profile' : attribute ? 'attribute' : 'domain'
  const group = !first && groups.find(g => g === params.get('group')) || ''
  const topic = !attribute ? topics.find(t => t.name === params.get('topic')) : undefined
  const complete = mode === 'domain' && !topic && params.get('domain') === 'all'
  const domain = !attribute && !topic && !complete ? domains.find(d => d === params.get('domain')) || (first ? '' : 'Memory') : ''
  const measures = topic ? topic.ids.map(id => findAttribute(id)!) :
    attribute ? [attribute] : attributes.filter(a => !domain || a.domain === domain)
  const people = first ? (second ? [first, second] : [first]) : profiles.filter(p => !group || p.group === group)
  const query = params.get('q') || ''
  const terms = normalize(query).split(' ')
  const keep = (item: Profile | Attribute) => {
    const label = normalize(item.id + ' ' + item.name + ' ' + ('domain' in item ? item.domain : ''))
    return terms.every(t => label.includes(t))
  }
  const raw = first
    ? measures.filter(keep).map(a => ({ entry: a, cells: people.map(p => ratingAt(p, a)) }))
    : people.filter(keep).map(p => ({ entry: p, cells: measures.map(a => ratingAt(p, a)) }))
  const hideFives = scope !== 'research' && params.get('fives') === 'hide'
  const hideSelections = scope === 'all' && params.get('selection') === 'hide'
  const showBlank = params.get('blank') === 'show'
  const pairedOnly = !!second && params.get('pairs') === 'only'
  const visible = (r: Rating) => included(r, scope) &&
    (!hideFives || r.hypothesis !== 'reference') && (!hideSelections || r.hypothesis !== 'selection')
  const activeId = params.get('cell')
  const rows: RatingRowView[] = []
  let shown = 0
  let both = 0
  let supportedPairs = 0
  let selected: Rating | undefined
  for (const row of raw) {
    if (second && row.cells.every(r => r.basis === 'R')) supportedPairs++
    const cells = row.cells.map(r => visible(r) ? r : undefined)
    const paired = second && cells.every(Boolean)
    if (paired) both++
    if (pairedOnly ? !paired : !showBlank && !cells.some(Boolean)) continue
    for (const r of cells) {
      if (!r) continue
      shown++
      if (r.id === activeId) selected = r
    }
    rows.push({ entry: row.entry, cells })
  }
  const columns = first ? people : measures
  return {
    first, second, attribute, domain, topic, scope, group, query, mode, rows, columns, complete,
    hideFives, hideSelections, pairedOnly, showBlank, shown, both, supportedPairs, selected,
    possible: raw.length * columns.length, rowCount: raw.length,
  }
}

const options = { escapeFormulae: true, newline: '\n' }

// Keep links used for the judgment separate from all notes on the actual
// pairing. The two sets may differ for mixed findings and extrapolations.
export function rationaleCsv(entries: Rating[]) {
  const rows = entries.map(r => ({
    profile_id: r.profile_id, profile: r.profile.name, attribute_id: r.attribute_id,
    attribute: r.attribute.name, domain: r.attribute.domain, score: r.score, basis: r.basis,
    basis_label: basisNames[r.basis], research_supported_direction: r.basis === 'R' ? 'yes' : 'no',
    research_score: r.basis === 'R' ? r.score : '', hypothesis: r.hypothesis,
    rationale: r.rationale, note_ids: r.note_ids,
    source_urls: r.sources.map(s => s.source_url).join(' '),
    pair_note_ids: cell(r.profile, r.attribute).notes.map(s => s.id).join(' '),
    definition: r.attribute.definition, example_task: r.attribute.example_task,
    scale: '1-10 ordinal. 5 predicts similar performance. Every magnitude is a judgment.',
  }))
  return Papa.unparse(rows, options) + '\n'
}

export function matrixCsv(researchOnly: boolean) {
  const rows = profiles.map(p => [p.id, p.name, ...attributes.map(a => {
    const r = ratingAt(p, a)
    if (researchOnly) return r.basis === 'R' ? r.score : ''
    return r.score + r.basis
  })])
  return Papa.unparse([['profile_id', 'profile', ...attributes.map(a => a.id)], ...rows], options) + '\n'
}
