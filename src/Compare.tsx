import { StudyNotes } from './StudyNotes'
import { useState } from 'react'
import { ArrowLeftRight, ArrowRight, Check, ChevronDown, ChevronRight, CircleHelp, Columns2, Plus, Printer, X } from 'lucide-react'
import { accent, profileIndex, Signature } from './Artwork'
import { profiles, matches, sourceName, type Profile } from './catalog'
import { CopyLink, ExternalLink, SearchBox, type Selection } from './Controls'
import { Modal, CloseButton } from './Detail'
import { compareHref, openDetail } from './navigation'

export function Picker({ except, options, choose, close }: {
  except?: Profile, options?: Profile[], choose: (p: Profile) => void, close: () => void
}) {
  const [query, set] = useState('')
  const result = options ?? profiles.filter(p => p !== except && matches(p, query))
  return <Modal close={close}>
    <div className="modal-bar">
      <h2 id="modal-title">{options ? 'Which profile should be replaced?' : 'Choose a profile'}</h2>
      <CloseButton close={close}/>
    </div>
    <div className="picker">
      {!options && <SearchBox value={query} set={set} placeholder="Search profiles"/>}
      <div className="related">
        {result.map(p => <button key={p.id} onClick={() => choose(p)}>
          <Signature id={p.id} />
          <span><b>{p.name}</b><small>{p.id} · {p.kind}</small></span>
          <ChevronRight size={17}/>
        </button>)}
        {!result.length && <p role="status">No other profiles match. Try another term.</p>}
      </div>
    </div>
  </Modal>
}

export function Tray({ selection, choose }: { selection: Selection, choose: () => void }) {
  const { selected, toggle } = selection
  return <aside className="tray" aria-label="Comparison selection">
    <span className="tray-label" aria-live="polite"><Columns2 size={19}/>{selected.length} of 2 selected</span>
    <div className="choices">
      {selected.map(p => <button key={p.id} onClick={() => toggle(p)} aria-label={'Remove ' + p.name}>
        <span>{p.name}</span><X size={15}/>
      </button>)}
    </div>
    {selected.length === 1
      ? <button className="action primary" onClick={choose}><Plus size={17}/>Choose second profile</button>
      : <a className="action primary" href={compareHref(selected[0], selected[1])}>Compare profiles <ArrowRight size={17}/></a>}
  </aside>
}

function ComparisonCard({ profile: p, change }: { profile: Profile, change: () => void }) {
  return <article className="comparison" style={accent(profileIndex(p.id))}>
    <button className="choose" onClick={change} aria-haspopup="dialog">
      <span className="visually-hidden">Change profile, currently </span>
      <Signature id={p.id} />
      <span><small className="code">{p.id}</small> <b>{p.name}</b></span>
      <ChevronDown size={19}/>
    </button>
    <div className="comp-context">
      <span className="tag">{p.kind}</span>
      <p className="family">{p.group}</p>
    </div>
    <p>{p.scope}</p>
    <div className="question">
      <h3><CircleHelp size={17}/>Research question</h3>
      <p>{p.research_question}</p>
    </div>
    <div className="reading">
      <span>Background reading</span>
      <ExternalLink href={p.background_url}>{sourceName(p)}</ExternalLink>
    </div>
  </article>
}

export function Compare({ pair }: { pair: [Profile, Profile] }) {
  const [changing, setChanging] = useState<Profile | null>(null)
  const [a, b] = pair
  const focus = [...new Set([...a.focus, ...b.focus])]
  const shared = focus.filter(item => a.focus.includes(item) && b.focus.includes(item))
  const measures = [...shared, ...focus.filter(item => !shared.includes(item))]
  return <div className="wrap comparison-page">
    <div className="section-title">
      <div><div className="eyebrow"><Columns2 size={17}/>Side by side</div>
        <h1>Compare profiles</h1></div>
      <div className="actions">
        <button className="action print" onClick={() => window.print()}><Printer size={16}/>Print</button>
        <CopyLink/>
      </div>
    </div>
    <p>Compare research questions, proposed measures and selected study findings. No ratings are assigned.</p>
    <div className="pair">
      <ComparisonCard key={a.id} profile={a} change={() => setChanging(a)}/>
      <ComparisonCard key={b.id} profile={b} change={() => setChanging(b)}/>
      <a className="swap icon-btn" href={compareHref(b, a)} aria-label="Swap profiles" title="Swap profiles">
        <ArrowLeftRight size={17}/>
      </a>
    </div>
    <section className="measures">
      <h2>Attributes to investigate</h2>
      <p>{shared.length
        ? 'Both questions suggest investigating ' + shared.map(item => item.name.toLowerCase()).join(' and ') + '.'
        : 'These questions have no proposed measures in common.'} <span className="screen-only">A check marks a measure suggested for that question.</span><span className="print-only">“Proposed” marks a measure suggested for that question.</span> It says nothing about how someone would perform.</p>
      <table>
        <thead><tr><th scope="col">Attribute</th>{pair.map(p => <th key={p.id} scope="col">{p.name}</th>)}</tr></thead>
        <tbody>
          {measures.map(item => <tr key={item.id}>
            <th scope="row">
              <button onClick={() => openDetail(item.id)}>{item.name}<ChevronRight size={16}/></button>
              <small>{item.id} · <span className="screen-only">{item.domain}</span><span className="print-only">{item.definition}</span></small>
            </th>
            {pair.map(p => <td key={p.id}>
              {p.focus.includes(item)
                ? <span className="linked"><Check size={17}/><span>Proposed</span></span>
                : <span>Unlisted</span>}
            </td>)}
          </tr>)}
        </tbody>
      </table>
      <p className="caution"><span className="screen-only">Select an attribute for its definition and example task. </span>Background sources provide context for the profiles. They do not establish comparative results.</p>
    </section>
    <section className="paired-studies">
      <h2>Study notes</h2>
      <p>These papers may use different tasks or populations. Reading them side by side cannot establish a difference between the two profiles. Direct matches cover the profile and measure. Related studies differ in sample or task.</p>
      <div>{pair.map(p => <StudyNotes key={p.id} entry={p} pair/>)}</div>
    </section>
    {changing !== null && <Picker except={changing === a ? b : a} close={() => setChanging(null)}
      choose={p => {
        location.hash = changing === a ? compareHref(p, b) : compareHref(a, p)
        setChanging(null)
      }}/>}
  </div>
}
