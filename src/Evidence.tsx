import { useRef } from 'react'
import { BookOpen, BookOpenText, CircleHelp, Download, ChartNoAxesCombined, FlaskConical, Grid3X3, Layers, Library, SearchX, Users, X } from 'lucide-react'
import questionsUrl from '../data/open_questions.csv?url'
import { attributes, domains, findAttribute, findProfile, groups, normalize, profiles } from './catalog'
import { CopyLink, SearchBox, Select } from './Controls'
import { cell, fitLabels, openQuestions, pairCount, papers, proposals, studies, studyHref, topics, total, type Study } from './evidence'
import { openDetail, updateFilters } from './navigation'
import { EvidenceDownloads, Finding, Match, Reference } from './StudyNotes'

type Params = { params: URLSearchParams }
const alphabetic = (a: string, b: string) => a.localeCompare(b)
const profileOptions = profiles.map(p => p.name).sort(alphabetic)
const attributeOptions = attributes.map(a => a.name).sort(alphabetic)
const labelOptions = [fitLabels.direct, fitLabels.related]
const topicFor = (params: URLSearchParams) => topics.find(t => t.name === params.get('topic'))

function Topics({ params }: Params) {
  const current = topicFor(params)
  return <div className="topics">
    <span>Topics</span>
    {topics.map(t => <button key={t.name} aria-pressed={current === t}
      onClick={() => updateFilters({ topic: current === t ? '' : t.name, domain: '', attribute: '' })}>
      {t.name}{current === t && <X size={14}/>}
    </button>)}
    {current && <a className="text-link" href={'#/models?case=' + current.model}>
      <FlaskConical size={16}/>Try the model</a>}
  </div>
}

function StudyEntry({ study: s }: { study: Study }) {
  return <article className="study" data-id={s.id}>
    <div className="note-heading">
      <Match fit={s.fit}/>
      <h2>
        <button onClick={() => openDetail(s.profile_id)}>{s.profile.name}</button>
        <button onClick={() => openDetail(s.attribute_id)}>{s.attribute.name}</button>
      </h2>
    </div>
    <Finding study={s}/>
    <Reference study={s}/>
  </article>
}

function Proposal({ question }: { question: typeof openQuestions[number] }) {
  return <div className="proposal">
    <p>{question.reason}</p>
    <h3><FlaskConical size={17}/>Proposed test</h3>
    <p>{question.test}</p>
  </div>
}

function OpenQuestions() {
  const direct = proposals.filter(p => p.fit === 'direct').length
  const related = proposals.filter(p => p.fit === 'related').length
  return <div className="questions">
    <p>Of the {proposals.length} pairings proposed in the original research questions, <strong>{direct} have a direct match</strong> and <strong>{related} have related studies only</strong>. The remaining {openQuestions.length} have no study note here yet. Published studies may exist beyond this collection.</p>
    {openQuestions.map(q => <article className="study" key={q.id}>
      <div className="note-heading">
        <Match fit="proposed"/>
        <h2>
          <button onClick={() => openDetail(q.profile.id)}>{q.profile.name}</button>
          <button onClick={() => openDetail(q.attribute.id)}>{q.attribute.name}</button>
        </h2>
      </div>
      <Proposal question={q}/>
      <a className="text-link" href={studyHref(q.profile, q.attribute)}>Open this question</a>
    </article>)}
    <a className="action" href={questionsUrl} download="open_questions.csv"><Download size={16}/>Open questions CSV</a>
  </div>
}

function LibraryView({ params }: Params) {
  const toolbar = useRef<HTMLDivElement>(null)
  const profile = findProfile(params.get('profile') || '')
  const attribute = findAttribute(params.get('attribute') || '')
  const topic = topicFor(params)
  const gap = openQuestions.find(q => q.profile === profile && q.attribute === attribute)
  const query = params.get('q') || ''
  const words = normalize(query).split(' ')
  const fit = params.get('fit')
  const match = fit === 'direct' || fit === 'related' ? fit : undefined
  const notes = studies.filter(s => (!profile || s.profile === profile) && (!attribute || s.attribute === attribute) &&
    (!match || s.fit === match) && (!topic || topic.ids.includes(s.attribute_id)) &&
    words.every(w => s.searchText.includes(w)))
  const filtered = !!(profile || attribute || match || topic || query)
  const reset = () => updateFilters({ q: '', profile: '', attribute: '', fit: '', topic: '' })
  function filter(change: Record<string, string>) {
    if (toolbar.current && toolbar.current.getBoundingClientRect().top <= 1) {
      toolbar.current.scrollIntoView({ block: 'start' })
    }
    updateFilters(change)
  }
  return <>
    <Topics params={params}/>
    <div className="toolbar study-tools" ref={toolbar}>
      <SearchBox shortcut value={query} set={q => filter({ q })} placeholder="Search findings, authors or IDs"/>
      <Select icon={Users} label="All profiles" options={profileOptions} value={profile?.name || ''}
        set={v => filter({ profile: profiles.find(p => p.name === v)?.id || '' })}/>
      <Select icon={ChartNoAxesCombined} label="All attributes" options={attributeOptions} value={attribute?.name || ''}
        set={v => filter({ attribute: attributes.find(a => a.name === v)?.id || '', topic: '' })}/>
      <Select icon={FlaskConical} label="All matches" options={labelOptions} value={match ? fitLabels[match] : ''}
        set={v => filter({ fit: !v ? '' : v === fitLabels.direct ? 'direct' : 'related' })}/>
    </div>
    <div className="result-count">
      <span role="status">{notes.length} {notes.length === 1 ? 'note' : 'notes'} from {papers(notes)} {papers(notes) === 1 ? 'paper' : 'papers'}</span>
      {profile && <button className="filter-tag" onClick={() => filter({ profile: '' })}>{profile.name}<X size={14}/></button>}
      {attribute && <button className="filter-tag" onClick={() => filter({ attribute: '' })}>{attribute.name}<X size={14}/></button>}
      {filtered && <button onClick={reset}>Clear all</button>}
    </div>
    {profile && attribute && <details className="pair-details" open={!notes.length}>
      <summary>Original question and measure</summary>
      <div className="cell-context">
        <div><button onClick={() => openDetail(profile.id)}>{profile.name} · {profile.id}</button>
          <p>{profile.research_question}</p></div>
        <div><button onClick={() => openDetail(attribute.id)}>{attribute.name} · {attribute.id}</button>
          <p>{attribute.definition}</p></div>
        <p className="caution">{profile.focus.includes(attribute)
          ? 'This measure is proposed in the profile’s research question.'
          : 'The original question does not list this measure.'} Open the attribute for a suggested task.</p>
        <a className="text-link" href={'#/ratings?profile=' + profile.id + '&scope=all&cell=' + profile.id + '-' + attribute.id}>Read the numerical estimate and rationale</a>
      </div>
    </details>}
    {gap && <section className="gap-test">
      <h2>Open question</h2>
      <Proposal question={gap}/>
      <a className="text-link" href="#/evidence?view=questions">All open questions</a>
    </section>}
    {gap ? null : notes.length ? <div className="study-list">{notes.map(s => <StudyEntry key={s.id} study={s}/>)}</div> :
      <div className="empty">
        <SearchX size={32}/>
        <h2>No matching study notes</h2>
        <p>A gap in this collection leaves the question open. It does not mean a study found no difference.</p>
        <button className="action" onClick={reset}>Show all study notes</button>
      </div>}
  </>
}

function MapView({ params }: Params) {
  const topic = topicFor(params)
  const domain = domains.find(d => d === params.get('domain')) || 'Attention'
  const columns = topic ? topic.ids.map(id => findAttribute(id)!) : attributes.filter(a => a.domain === domain)
  const group = groups.find(g => g === params.get('group')) || ''
  const query = params.get('q') || ''
  const populated = params.get('entries') === 'yes'
  const rows = profiles.filter(p => (!group || p.group === group) &&
    normalize(p.id + ' ' + p.name).includes(normalize(query)) &&
    (!populated || columns.some(a => cell(p, a).fit !== 'unreviewed')))
  return <>
    <Topics params={params}/>
    <div className="map-tools">
      <Select icon={Layers} label={topic ? 'Choose domain' : 'Domain'} required={!topic} options={domains}
        value={topic ? '' : domain} set={v => updateFilters({ domain: v, topic: '' })}/>
      <Select icon={Users} label="All groups" options={groups}
        value={group} set={v => updateFilters({ group: v })}/>
      <SearchBox shortcut value={query} set={q => updateFilters({ q })} placeholder="Find a profile"/>
    </div>
    <div className="map-key">
      {Object.keys(fitLabels).map(key => <Match fit={key as keyof typeof fitLabels} key={key}/>)}
    </div>
    <div className="map-caption">
      <span role="status">{topic?.name || domain} · {rows.length} {rows.length === 1 ? 'profile' : 'profiles'}</span>
      <label><input type="checkbox" checked={populated}
        onChange={e => updateFilters({ entries: e.target.checked ? 'yes' : '' })}/>Hide empty rows</label>
    </div>
    {rows.length > 0 ? <div className="map-scroll" key={topic?.name || domain} tabIndex={0}
      role="region" aria-label="Scrollable evidence map">
      <table className="coverage" style={{ minWidth: 'calc(var(--row-label) + ' + columns.length + ' * var(--column-size))' }}>
        <caption className="visually-hidden">Coverage for {topic?.name || domain}. Select a symbol to read the entry.</caption>
        <thead><tr><th scope="col">Profile</th>
          {columns.map(a => <th scope="col" key={a.id}>
            <button onClick={() => openDetail(a.id)}><span className="code">{a.id}</span>{a.name}</button>
          </th>)}
        </tr></thead>
        <tbody>{rows.map(p => <tr key={p.id}>
          <th scope="row"><button onClick={() => openDetail(p.id)}>{p.name}</button></th>
          {columns.map(a => {
            const { fit, proposed, notes } = cell(p, a)
            const label = [p.name, a.name, fitLabels[fit],
              notes.length > 1 ? notes.length + ' notes' : '',
              notes.length > 0 && proposed ? 'Also proposed' : '',
            ].filter(Boolean).join(' · ')
            return <td key={a.id} data-fit={fit} title={label}>
              {fit === 'unreviewed' ? <><Match fit={fit} label={false}/><span className="visually-hidden">No entry</span></> :
                <a href={studyHref(p, a)} aria-label={label}><Match fit={fit} label={false}/>
                  {notes.length > 1 && <small>{notes.length}</small>}</a>}
            </td>
          })}
        </tr>)}</tbody>
      </table>
    </div> : <div className="empty">
      <h2>No profiles match these filters</h2>
      <p>Try another group or show rows without entries.</p>
      <button className="action" onClick={() => updateFilters({ group: '', entries: '', q: '' })}>Show all profiles</button>
    </div>}
    <p className="caution">Select a symbol to explore the pairing. The map shows the closest match when several notes cover a pairing. Numbers count notes. A dash means the collection has no entry yet.</p>
  </>
}

export function Evidence({ params }: Params) {
  const map = params.get('view') === 'map'
  const questions = params.get('view') === 'questions'
  const topic = topicFor(params)
  const suffix = topic ? 'topic=' + encodeURIComponent(topic.name) : ''
  return <div className="wrap evidence">
    <div className="section-title">
      <div><div className="eyebrow"><Library size={18}/>Research catalog</div>
        <h1>Evidence library</h1></div>
      <div className="actions"><CopyLink/></div>
    </div>
    <p className="library-intro">A <strong>direct match</strong> studies the profile and measure. A <strong>related study</strong> differs in population, task or setting. Either can find a difference, mixed results or no clear difference.</p>
    <details className="methods">
      <summary>How we selected and summarized studies</summary>
      <p>We looked for papers on the catalog’s proposed measures and related tasks. The AI-assisted notes draw on abstracts and selected full texts. They have not had independent expert review. Check the linked paper before citing a result.</p>
      <p>This is a selective reading list. A match describes scope. It does not grade study quality or predict individual behavior. Multiple notes can draw on one paper.</p>
    </details>
    <div className="evidence-tabs">
      <a aria-current={map || questions ? undefined : 'page'} href={'#/evidence' + (suffix ? '?' + suffix : '')}>
        <BookOpenText size={18}/>Study notes</a>
      <a aria-current={map ? 'page' : undefined} href={'#/evidence?view=map' + (suffix ? '&' + suffix : '')}>
        <Grid3X3 size={17}/>Evidence map</a>
      <a aria-current={questions ? 'page' : undefined} href="#/evidence?view=questions">
        <CircleHelp size={17}/>Open questions</a>
    </div>
    {map && <p className="map-intro">Study notes cover <strong>{pairCount} of {total.toLocaleString('en-US')} pairings</strong>. Proposals identify questions to test. A dash marks a gap in this collection.</p>}
    {questions ? <OpenQuestions/> : map ? <MapView params={params}/> : <LibraryView params={params}/>}
    <div className="study-footer">
      <h2><BookOpen size={21}/>Data and methods</h2>
      <p>See <a className="text-link" href="#/about">About the lab</a> for the scope of the review, study limitations and all data files. Check the original sources before using these AI-assisted summaries.</p>
      <div className="downloads"><EvidenceDownloads/></div>
      <p>Both downloads include the full collection regardless of filters. The map preserves proposals and all study IDs separately.</p>
    </div>
  </div>
}
