import { Interpretation, StudyNotes } from './StudyNotes'
import { ArrowLeft, ChevronRight, CircleHelp, FlaskConical, Grid3X3, Layers, X } from 'lucide-react'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { accent, profileIndex, Signature } from './Artwork'
import { DomainIcon } from './Catalog'
import { domains, profiles, sourceName, type Attribute, type Profile } from './catalog'
import { CompareButton, CopyLink, ExternalLink, type Selection } from './Controls'
import { closeDetail, openDetail } from './navigation'

export function Modal({ children, close }: { children: ReactNode, close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    dialog.querySelector('input')?.focus()
    return () => dialog.close()
  }, [])

  return <dialog ref={ref} aria-labelledby="modal-title"
    onCancel={e => {e.preventDefault(); close()}}
    onClick={e => { if (e.target === ref.current) close() }}>
    <div className="modal">
      {children}
    </div>
  </dialog>
}

export function CloseButton({ close }: { close: () => void }) {
  return <button className="icon-btn" aria-label="Close dialog" onClick={close}><X size={21}/></button>
}

function ProfileInfo({ p, selection }: { p: Profile, selection: Selection }) {
  return <>
    <div className="modal-content" style={accent(profileIndex(p.id))}>
      <div className="detail-title">
        <div className="identity">
          <span className="code">{p.id}</span>
          <h2 id="modal-title">{p.name}</h2>
          <span className="tag">{p.kind}</span>
        </div>
        <Signature id={p.id} />
      </div>
      <div className="family"><Layers size={16} />{p.group}</div>
      <p>{p.scope}</p>
      <div className="prompt">
        <h3><CircleHelp size={18}/>Research question</h3>
        <p>{p.research_question}</p>
      </div>
      <h3>Attributes to investigate</h3>
      <div className="related">
        {p.focus.map(a => <button key={a.id} onClick={() => openDetail(a.id)}>
          <DomainIcon domain={a.domain} />
          <span><b>{a.name}</b><small>{a.definition}</small></span>
          <ChevronRight size={18}/>
        </button>)}
      </div>
      <a className="text-link rating-link" href={'#/ratings?profile=' + p.id + '&scope=all'}>
        <Grid3X3 size={16}/>Explore 72 estimated ratings<ChevronRight size={15}/>
      </a>
      <Interpretation profile={p}/>
      <StudyNotes entry={p}/>
      <h3>Background reading</h3>
      <ExternalLink href={p.background_url}>{sourceName(p)}</ExternalLink>
      <p className="caution">The source provides background. The separate numerical estimates are task hypotheses and cannot predict an individual’s abilities.</p>
    </div>
    <div className="modal-footer">
      <CopyLink/>
      <CompareButton profile={p} selection={selection} full/>
    </div>
  </>
}

function AttributeInfo({ a }: { a: Attribute }) {
  const related = profiles.filter(p => p.focus.includes(a))
  return <>
    <div className="modal-content" style={accent(domains.indexOf(a.domain))}>
      <div className="detail-title">
        <div className="identity">
          <span className="code">{a.id}</span>
          <h2 id="modal-title">{a.name}</h2>
          <span className="tag">{a.domain}</span>
        </div>
        <DomainIcon domain={a.domain}/>
      </div>
      <p>{a.definition}</p>
      <a className="text-link rating-link" href={'#/ratings?attribute=' + a.id + '&scope=all'}>
        <Grid3X3 size={16}/>Explore estimates across 50 profiles<ChevronRight size={15}/>
      </a>
      <div className="prompt">
        <h3><FlaskConical size={18}/>Example task</h3>
        <p>{a.example_task}</p>
      </div>
      <h3>Profiles that propose this measure</h3>
      {related.length ? <div className="related">
        {related.map(p => <button key={p.id} onClick={() => openDetail(p.id)}>
          <Signature id={p.id}/>
          <span><b>{p.name}</b><small>{p.id} · {p.kind}</small></span>
          <ChevronRight size={18}/>
        </button>)}
      </div> : <p>No profile currently lists this attribute as a focus.</p>}
      <StudyNotes entry={a}/>
      <p className="caution">This task is a research proposal. Individual assessment would require a validated instrument, appropriate accommodations and a reference population.</p>
    </div>
    <div className="modal-footer">
      <CopyLink/>
      <a className="action primary" href={'#/attributes?domain=' + encodeURIComponent(a.domain)}>Explore domain</a>
    </div>
  </>
}

export function Detail({ entry, selection }: { entry: Profile | Attribute, selection: Selection }) {
  const isProfile = 'focus' in entry
  return <Modal close={closeDetail}>
    <div className="modal-bar">
      {history.state?.parent
        ? <button className="text-link" onClick={() => history.back()}><ArrowLeft size={16}/>Back</button>
        : <span className="eyebrow">{isProfile ? 'Profile' : 'Attribute'} details</span>}
      <CloseButton close={closeDetail}/>
    </div>
    {isProfile ? <ProfileInfo p={entry} selection={{
      ...selection,
      toggle(p) {
        selection.toggle(p)
        closeDetail()
      },
    }}/> : <AttributeInfo a={entry}/>}
  </Modal>
}
