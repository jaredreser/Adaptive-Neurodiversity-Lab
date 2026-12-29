import { BookOpen, Circle, CircleDot, Download, Minus, Diamond } from 'lucide-react'
import evidenceCsv from '../data/evidence.csv?raw'
import type { Attribute, Profile } from './catalog'
import { ExternalLink } from './Controls'
import { coverageCsv, fitLabels, interpretations, notesFor, openQuestions, studyHref, type Study } from './evidence'

const symbols = { direct: CircleDot, related: Diamond, proposed: Circle, unreviewed: Minus }

export function Match({ fit, label = true }: { fit: keyof typeof fitLabels, label?: boolean }) {
  const Symbol = symbols[fit]
  return <span className={'match ' + fit}><Symbol size={16} aria-hidden="true"/>
    {label && fitLabels[fit]}</span>
}

const evidenceUrl = URL.createObjectURL(new Blob([evidenceCsv], { type: 'text/csv;charset=utf-8' }))

export function downloadCsv(filename: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30_000)
}

export function EvidenceDownloads() {
  return <>
    <a className="action" download="evidence.csv" href={evidenceUrl}><Download size={16}/>Evidence CSV</a>
    <button type="button" className="action" onClick={() => downloadCsv('evidence-map.csv', coverageCsv())}><Download size={16}/>Full map CSV</button>
  </>
}

export function Finding({ study }: { study: Study }) {
  return <div className="finding">
    <p>{study.finding}</p>
    <p><strong>Limit</strong> {study.limitation}</p>
  </div>
}

export function Reference({ study: s, compact }: { study: Study, compact?: boolean }) {
  return <div className="reference">
    <ExternalLink href={s.source_url}>{s.first_author} · {s.year}</ExternalLink>
    <span>{s.design}</span>
    {!compact && <cite>{s.title}</cite>}
  </div>
}

export function Interpretation({ profile, pair = false }: { profile: Profile, pair?: boolean }) {
  const reading = interpretations.get(profile.id)
  if (!reading) return null
  return <section className="interpretation" data-profile={profile.id}>
    <h3>{pair ? profile.name : 'Working interpretation'}</h3>
    <p>{reading.interpretation}</p>
    <div className="citations">
      {reading.sources.map(s =>
        <ExternalLink key={s.source_url} href={s.source_url}>{s.first_author} ({s.year})</ExternalLink>)}
    </div>
    <details>
      <summary>How to test this</summary>
      <p>{reading.next_test}</p>
    </details>
    {!pair && <p className="caution">AI-assisted reading of selected papers. No independent expert review.</p>}
  </section>
}

export function StudyNotes({ entry, pair = false, measure }: {
  entry: Profile | Attribute, pair?: boolean, measure?: Attribute,
}) {
  const isProfile = 'focus' in entry
  const href = isProfile ? studyHref(entry) : studyHref(undefined, entry)
  const all = notesFor(entry)
  const unresolved = openQuestions.filter(q => q.profile === entry || q.attribute === entry)
  const notes = measure ? all.filter(s => s.attribute === measure) : all.slice(0, 2)
  if (!notes.length) return <section className="short-studies">
    <h3>Study notes</h3>
    <p>No study note for this {isProfile ? 'profile' : 'attribute'} yet. A gap in this collection leaves the question open.</p>
  </section>
  return <section className="short-studies">
    <h3>{pair ? entry.name : 'Study notes'}</h3>
    <a className="text-link" href={href}><BookOpen size={16}/>
      {all.length === 1 ? 'Read study note' : 'See all ' + all.length + ' study notes'}</a>
    {!pair && <p className="caution">A direct match covers the profile and measure. Related studies differ in their sample or task. Neither label rates the strength of the evidence.</p>}
    {notes.map(s =>
      <div key={s.id} className="short-study">
        <div className="note-heading">
          <h4>{isProfile ? s.attribute.name : s.profile.name}</h4>
          <Match fit={s.fit}/>
        </div>
        <Finding study={s} />
        <Reference study={s} compact/>
      </div>)}
    {unresolved.map(q => <a key={q.id} className="unresolved-link text-link" href={studyHref(q.profile, q.attribute)}>
      Open question · {isProfile ? q.attribute.name : q.profile.name}
    </a>)}
  </section>
}
