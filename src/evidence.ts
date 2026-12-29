import Papa from 'papaparse'
import interpretationCsv from '../data/interpretations.csv?raw'
import questionsCsv from '../data/open_questions.csv?raw'
import csv from '../data/evidence.csv?raw'
import { attributes, findAttribute, findProfile, normalize, parseCsv, profiles, read, type Attribute, type Profile } from './catalog'

interface StudyRow {
  id: string
  profile_id: string
  attribute_id: string
  fit: 'direct' | 'related'
  design: string
  finding: string
  limitation: string
  title: string
  source_url: string
  first_author: string
  year: string
}

export interface Study extends StudyRow {
  profile: Profile
  attribute: Attribute
  searchText: string
}

export const studies: Study[] = read<StudyRow>(csv).map(row => {
  const profile = findProfile(row.profile_id)
  const attribute = findAttribute(row.attribute_id)
  if (!profile || !attribute) throw new Error('Unknown catalog ID in ' + row.id)
  const searchText = normalize([
    ...Object.values(row), profile.name, profile.group, profile.kind, attribute.name, attribute.domain,
  ].join(' '))
  return { ...row, profile, attribute, searchText }
})

interface InterpretationRow {
  profile_id: string
  note_ids: string
  interpretation: string
  next_test: string
}

// Cite each paper once, even when a single paper contributes several measures.
export const byNote = new Map(studies.map(s => [s.id, s]))
export const interpretations = new Map(parseCsv<InterpretationRow>(interpretationCsv).map(row => {
  const citations = new Map<string, Study>()
  for (const id of row.note_ids.split(' ')) {
    const study = byNote.get(id)
    if (!study || study.profile_id !== row.profile_id) throw new Error('Invalid study link ' + id)
    citations.set(study.source_url, study)
  }
  return [row.profile_id, { ...row, sources: [...citations.values()] }]
}))

interface QuestionRow {
  id: string
  profile_id: string
  attribute_id: string
  reason: string
  test: string
}

export const openQuestions = read<QuestionRow>(questionsCsv).map(q => {
  const profile = findProfile(q.profile_id)
  const attribute = findAttribute(q.attribute_id)
  if (!profile || !attribute) throw new Error('Unknown catalog ID in ' + q.id)
  return { ...q, profile, attribute }
})

export const fitLabels = {
  direct: 'Direct match',
  related: 'Related study',
  proposed: 'Proposed only',
  unreviewed: 'No entry',
}

export const topics = [
  { name: 'Threat responses', model: 'threat', ids: ['A012', 'A038', 'A049', 'A053'] },
  { name: 'Iterative Updating', model: 'updating', ids: ['A013', 'A014', 'A061', 'A062', 'A064', 'A011', 'A026', 'A030'] },
  { name: 'Foraging', model: 'foraging', ids: ['A050', 'A051', 'A054', 'A070'] },
]

export const papers = (entries: Study[]) => new Set(entries.map(s => s.source_url)).size

export function notesFor(entry: Attribute | Profile) {
  return studies.filter(s => s.profile === entry || s.attribute === entry)
}

const byPair = new Map<string, Study[]>()
for (const study of studies) {
  const key = study.profile_id + study.attribute_id
  const list = byPair.get(key) ?? []
  list.push(study)
  byPair.set(key, list)
}

export const pairCount = byPair.size
export const total = profiles.length * attributes.length

// A proposed measure is independent of the literature. The map shows the closest
// fit when there are multiple entries. Keep every source in the detail and export.
export function cell(p: Profile, a: Attribute) {
  const notes = byPair.get(p.id + a.id) ?? []
  const proposed = p.focus.includes(a)
  const fit = notes.some(s => s.fit === 'direct') ? 'direct' : notes.length ? 'related' :
    proposed ? 'proposed' : 'unreviewed'
  return { notes, proposed, fit } as const
}

export const proposals = profiles.flatMap(p => p.focus.map(a => cell(p, a)))

export function coverageCsv() {
  const rows = profiles.flatMap(p => attributes.map(a => {
    const { notes, proposed, fit } = cell(p, a)
    return {
      profile_id: p.id, profile: p.name, attribute_id: a.id, attribute: a.name, domain: a.domain,
      proposed: proposed ? 'yes' : 'no', coverage: fit, evidence_ids: notes.map(n => n.id).join(' '),
    }
  }))
  return Papa.unparse(rows, { escapeFormulae: true, newline: '\n' }) + '\n'
}

export function studyHref(profile?: Profile, attribute?: Attribute) {
  const params = new URLSearchParams()
  if (profile) params.set('profile', profile.id)
  if (attribute) params.set('attribute', attribute.id)
  return '#/evidence' + (params.size ? '?' + params : '')
}
