import { useState } from 'react'
import workbook from '../data/ratings-2026-12.xlsx?url'
import { ArrowRight, ChartNoAxesCombined, ChevronDown, Columns2, Download, Grid3X3, Layers, ListFilter, NotebookText, Users } from 'lucide-react'
import { attributes, domains, groups, profiles, repository } from './catalog'
import { CopyLink, ExternalLink, SearchBox, Select } from './Controls'
import { topics } from './evidence'
import { compareHref, updateFilters } from './navigation'
import { counts, fullGrid, matrixCsv, overlap, ratingView, ratings, rationaleCsv, type Scope } from './ratings'
import { RatingDetail } from './RatingDetail'
import { RatingTable } from './RatingTable'
import { downloadCsv } from './StudyNotes'

type View = ReturnType<typeof ratingView>
const number = (n: number) => n.toLocaleString('en-US')
const scopes: [Scope, string, number][] = [
  ['research', 'Research only', counts.R],
  ['indirect', 'Include indirect', counts.R + counts.I],
  ['all', 'All estimates', ratings.length],
]
const alphabetic = (a: string, b: string) => a.localeCompare(b)
const names = profiles.map(p => p.name).sort(alphabetic)
const attributeNames = attributes.map(a => a.name).sort(alphabetic)
const topicsAndDomains = [...domains, ...topics.map(t => t.name)]
const clear = { q: '', group: '', profile: '', with: '', attribute: '', topic: '', domain: '', pairs: '', blank: '', cell: '' }

function change(options: Record<string, string>) {
  updateFilters({ cell: '', ...options })
}

function selectProfile(name: string) {
  return profiles.find(p => p.name === name)?.id || ''
}

export function RatingDownloads() {
  return <>
    <a className="action" download="Adaptive-Neurodiversity-Lab-ratings-2026-12.xlsx" href={workbook}>
      <Download size={16}/>Excel workbook</a>
    <button className="action" onClick={() => downloadCsv('ratings-with-sources.csv', rationaleCsv(ratings))}>
      <Download size={16}/>All ratings and sources CSV</button>
    <button className="action" onClick={() => downloadCsv('matrix-with-codes.csv', matrixCsv(false))}>
      <Download size={16}/>Coded matrix CSV</button>
    <button className="action" onClick={() => downloadCsv('research_only.csv', matrixCsv(true))}>
      <Download size={16}/>Research-only CSV</button>
    <button className="action" onClick={() => downloadCsv('pair_coverage.csv', overlap.csv)}>
      <Download size={16}/>Pair coverage CSV</button>
  </>
}

function Methods() {
  return <details className="methods rating-methods">
    <summary>How the estimates were made</summary>
    <p>This is a new AI-assisted draft using the lab’s profile descriptions, tasks and selected studies. The original 1,104 draft ratings remain separate. The estimates have not had independent expert review.</p>
    <p><strong>R · {number(counts.R)} research-supported directions.</strong> A study closely matches this profile and measure. Read the specific result and limitations. One match can describe a single sample, questionnaire or task. Other results can differ.</p>
    <p><strong>I · {number(counts.I)} indirect estimates.</strong> Related, mixed or inconclusive findings inform a speculative prediction. A study can address another attribute entirely.</p>
    <p><strong>S · {number(counts.S)} speculative judgments.</strong> These are proposals for testing. Some describe how an example was selected and would be circular as evidence for it.</p>
    <p><strong>How far from 5?</strong> A one-step difference is a modest prediction, two steps a larger one and three a marked one. Every magnitude is a judgment. The scale has no calibrated units. A 5 predicts similar performance for the comparison in the rationale. It is speculative each time.</p>
    <p>Study comparisons vary. A higher score can bring different costs and benefits as conditions change. Avoid totals, rankings and predictions about an individual.</p>
    <ExternalLink href={repository + '/blob/main/PROJECT_CONTEXT.md#numerical-ratings'}>Read the full method</ExternalLink>
  </details>
}

function RatingControls({ view }: { view: View }) {
  const { mode, first, second, attribute, domain, topic, scope, group, query, complete } = view
  const chooseSet = (value: string) => change(value === fullGrid
    ? { domain: 'all', topic: '' }
    : { domain: domains.includes(value) ? value : '', topic: domains.includes(value) ? '' : value })
  return <>
    <div className="rating-filters screen-only">
      <div className="rating-mode" role="group" aria-label="View ratings by">
        <button aria-pressed={mode === 'domain'} onClick={() => mode !== 'domain' && change(clear)}>
          <Grid3X3 size={17}/>By domain</button>
        <button aria-pressed={mode === 'profile'} onClick={() => !first && change({ ...clear, profile: 'P001' })}>
          <Columns2 size={17}/>By profile</button>
        <button aria-pressed={mode === 'attribute'} onClick={() => !attribute && change({ ...clear, attribute: 'A001' })}>
          <ListFilter size={17}/>By attribute</button>
      </div>
      <div className="rating-scope" role="group" aria-label="Evidence included across the full matrix">
        {scopes.map(([key, label, total]) => <button key={key} aria-pressed={scope === key}
          onClick={() => scope !== key && change({ scope: key === 'research' ? '' : key, fives: '', selection: '' })}>
          {label}<span>{number(total)}</span>
        </button>)}
      </div>
    </div>
    <div className={'rating-controls screen-only for-' + mode}>
      {first && <>
        <Select label="First profile" icon={Users} required value={first.name} options={names}
          set={name => change({ profile: selectProfile(name), with: name === second?.name ? first.id : second?.id || '' })}/>
        <Select label="Add second profile" icon={Columns2} value={second?.name || ''} options={names.filter(n => n !== first.name)}
          set={name => change({ with: selectProfile(name), pairs: name && view.pairedOnly ? 'only' : '' })}/>
      </>}
      {attribute
        ? <Select label="Attribute" icon={ChartNoAxesCombined} required value={attribute.name} options={attributeNames}
          set={name => change({ attribute: attributes.find(a => a.name === name)!.id })}/>
        : <Select label={first ? 'All domains' : 'Domain or topic'} icon={Layers} required={!first}
          value={complete ? fullGrid : topic?.name || domain} options={first ? topicsAndDomains : [fullGrid, ...topicsAndDomains]} set={chooseSet}/>}
      {!first && <Select label="All groups" icon={Users} options={groups} value={group} set={g => change({ group: g })}/>}
      <SearchBox shortcut value={query} set={q => change({ q })} placeholder={first ? 'Find an attribute' : 'Find a profile'}/>
    </div>
  </>
}

function Options({ view }: { view: View }) {
  const { scope, hideFives, hideSelections, pairedOnly, showBlank, second } = view
  const [expanded, setExpanded] = useState(false)
  const active = [hideFives, hideSelections, pairedOnly, showBlank].filter(Boolean).length
  return <>
    <button className="small-options text-link screen-only" aria-controls="rating-options" aria-expanded={expanded}
      onClick={() => setExpanded(!expanded)}>Row filters{active > 0 && ' (' + active + ')'}<ChevronDown size={14}/></button>
    <div id="rating-options" className="rating-options screen-only">
    {scope !== 'research' && <label>
      <input type="checkbox" checked={hideFives} onChange={() => change({ fives: hideFives ? '' : 'hide' })}/>
      Hide reference 5s</label>}
    {scope === 'all' && <label>
      <input type="checkbox" checked={hideSelections} onChange={() => change({ selection: hideSelections ? '' : 'hide' })}/>
      Hide selection items</label>}
    {second && <label><input type="checkbox" checked={pairedOnly}
      onChange={() => change({ pairs: pairedOnly ? '' : 'only', blank: '' })}/>Paired rows only</label>}
    {!pairedOnly && (scope !== 'all' || hideFives || hideSelections) && <label>
      <input type="checkbox" checked={showBlank} onChange={() => change({ blank: showBlank ? '' : 'show' })}/>
      Show empty rows</label>}
    </div>
  </>
}

function RationaleKey() {
  return <div className="basis-key">
    <span data-basis="R"><b>R</b>Research<span className="full-key">-supported direction</span></span>
    <span data-basis="I"><b>I</b>Indirect<span className="full-key"> · speculative</span></span>
    <span data-basis="S"><b>S</b>Speculative<span className="full-key"> judgment</span></span>
  </div>
}

export function Ratings({ params }: { params: URLSearchParams }) {
  const view = ratingView(params)
  const { first, second, attribute, topic, domain, scope, possible, shown, rowCount, both, supportedPairs, rows, selected } = view
  const label = first ? [first.name, second?.name].filter(Boolean).join(' and ') : attribute?.name || topic?.name || domain || fullGrid
  const filterKey = new URLSearchParams(params)
  filterKey.delete('cell')
  filterKey.delete('detail')
  const download = () => downloadCsv('visible-ratings.csv', rationaleCsv(rows.flatMap(row => row.cells.flatMap(r => r ? [r] : []))))
  return <div className="wrap evidence ratings">
    <div className="section-title">
      <div>
        <div className="eyebrow"><Grid3X3 size={17}/>{profiles.length} profiles × {attributes.length} attributes</div>
        <h1>Ratings matrix</h1>
      </div>
      <div className="actions">
        {!!shown && <button className="action save-view" onClick={download}><Download size={16}/>Export view</button>}
        <CopyLink/>
      </div>
    </div>
    <p className="library-intro"><strong>Every number is an estimate.</strong> Research supports the direction of R entries. I and S are speculative. Higher means more of the attribute on a 1–10 scale. A 5 predicts similar performance.</p>
    <Methods/>
    <RatingControls view={view}/>
    <div className="rating-legend"><RationaleKey/><Options view={view}/></div>
    <div className="rating-status">
      <h2>{label}</h2>
      <span role="status">{number(shown)} of {number(possible)} estimates shown</span>
      {view.mode === 'domain' && !view.complete && <button className="screen-only text-link expand-grid"
        onClick={() => change({ domain: 'all', topic: '' })}>All 72 columns <ArrowRight size={15}/></button>}
      <div className="print-only">{scopes.find(c => c[0] === scope)?.[1]}</div>
    </div>
    {first && second && <div className="rating-comparison">
      <p>Both estimates are visible for {both} of {rowCount} attributes. {supportedPairs
        ? 'Both profiles have research support for ' + supportedPairs + (supportedPairs === 1 ? ' attribute.' : ' attributes.')
        : 'No attribute in this set has a supported direction for both profiles.'} Separate studies cannot establish a difference between these profiles.</p>
      <a className="text-link screen-only" href={compareHref(first, second)}>Compare questions and studies <ArrowRight size={15}/></a>
    </div>}
    {rows.length > 0
      ? <RatingTable view={view} key={filterKey.toString()}/>
      : <div className="empty">
        <h2>{possible ? 'No estimates meet these filters' : 'No matching rows'}</h2>
        <p>{possible ? 'The research filter can leave gaps. A blank gives no information about performance.' : 'Try another search term or group.'}</p>
        <button className="action" onClick={() => change(possible
          ? { scope: 'all', fives: '', selection: '', pairs: '' }
          : { q: '', group: '' })}>{possible ? 'Show all estimates here' : 'Clear search and group'}</button>
      </div>}
    <p className="caution rating-guidance">A dash marks a filtered estimate. <span className="screen-only">Select a score for the reasoning, task and study notes. Use the arrow keys to move between scores.</span> These AI-assisted hypotheses cannot assess an individual.</p>
    <section className="study-footer screen-only">
      <h2><NotebookText size={20}/>Download the matrix</h2>
      <p>The December 2026 workbook includes all 3,600 ratings and a separate research-only sheet. The ratings and sources CSV includes the reasons and linked studies. The coded matrix keeps each score beside its letter. The research-only CSV leaves every speculative estimate blank.</p>
      <div className="downloads"><RatingDownloads/></div>
      {!!shown && <button className="text-link" onClick={download}><Download size={15}/>Download only the {number(shown)} visible estimates</button>}
      <p><strong>How much research do two profiles share?</strong> Of {number(overlap.total)} possible pairs, {number(overlap.research)} have an R on both sides of at least one attribute. No pair shares more than {overlap.maximum}. Including indirect estimates raises the pair count to {number(overlap.indirect)}. That extra coverage is speculative.</p>
      <p>The pair coverage CSV lists the shared R attributes and a link for every pair. Try <a className="text-link" href="#/ratings?profile=P001&with=P002&pairs=only">Autism and ADHD</a>. Separate studies can use very different tasks. Keep missing values blank. The <a className="text-link" href="#/evidence?view=map">evidence map</a> also includes studies with no clear direction.</p>
    </section>
    {selected && !params.has('detail') && <RatingDetail rating={selected}/>}
  </div>
}
