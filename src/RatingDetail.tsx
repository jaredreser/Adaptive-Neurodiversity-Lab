import { ArrowRight, BookOpen, FlaskConical } from 'lucide-react'
import { CopyLink } from './Controls'
import { CloseButton, Modal } from './Detail'
import { cell, studyHref, type Study } from './evidence'
import { updateFilters } from './navigation'
import { basisNames, prediction, type Rating } from './ratings'
import { Finding, Match, Reference } from './StudyNotes'

function closeRating() {
  if (history.state?.rating) history.back()
  else updateFilters({ cell: '' })
}

function Note({ study, rating }: { study: Study, rating: Rating }) {
  const same = study.attribute === rating.attribute
  return <article className="short-study" data-note={study.id}>
    <div className="note-heading">
      <h4>{study.id} · {study.attribute.name}</h4>
      <Match fit={study.fit}/>
    </div>
    {!same && <p className="other-measure">This study concerns another attribute. The estimate above extrapolates from it.</p>}
    <Finding study={study}/>
    <Reference study={study}/>
  </article>
}

export function RatingDetail({ rating: r }: { rating: Rating }) {
  const { profile, attribute, sources } = r
  const others = cell(profile, attribute).notes.filter(n => !sources.includes(n))
  const profileUrl = '#/ratings?profile=' + profile.id + '&scope=all'
  const measureUrl = '#/ratings?attribute=' + attribute.id + '&scope=all'
  return <Modal close={closeRating}>
    <div className="modal-bar">
      <span className="eyebrow">Estimate · {r.profile_id} / {r.attribute_id}</span>
      <CloseButton close={closeRating}/>
    </div>
    <div className="modal-content rating-detail">
      <h2 id="modal-title"><span>{profile.name}</span>{attribute.name}</h2>
      <div className="rating-explanation" data-basis={r.basis}>
        <div className="score-line">
          <span className="score-badge">{r.score}<small>{r.basis}</small></span>
          <div><h3>{basisNames[r.basis]}</h3>
            <p>{prediction(r)} · {r.score} on a 1–10 scale</p>
          </div>
        </div>
        <p>{r.rationale}</p>
        <p className="basis-explanation">{r.basis === 'R'
          ? 'The cited research supports a direction for the stated comparison. The number is a judgment. Effects can change across tasks and samples.'
          : r.basis === 'I'
          ? 'Speculative. Evidence is mixed or concerns a different task, group or setting. It cannot establish this estimate.'
          : 'Speculative. This prediction is a proposal to test. No study is used to assign its direction.'}</p>
        {r.hypothesis === 'reference' && <p className="basis-explanation">A 5 predicts similar performance under these conditions. A study with no clear difference cannot establish equivalence.</p>}
        {r.hypothesis === 'selection' && <p className="basis-explanation">This feature helps define the example. Exclude it when testing that definition or looking for independent associations.</p>}
      </div>
      <h3><FlaskConical size={18}/>What to measure</h3>
      <p>{attribute.definition}</p>
      <p><strong>Example task</strong> {attribute.example_task}</p>
      <p><strong>Profile scope</strong> {profile.scope}</p>
      {!!sources.length && <section>
        <h3><BookOpen size={18}/>{r.basis === 'R' ? 'Support for the direction' : 'What informed this estimate'}</h3>
        {sources.map(s => <Note study={s} rating={r} key={s.id}/>)}
      </section>}
      {!!others.length && <section>
        <h3>Other findings on this pairing</h3>
        <p>These notes provide further context, including results that may differ from the prediction.</p>
        {others.map(s => <Note study={s} rating={r} key={s.id}/>)}
      </section>}
      {(sources.some(s => s.attribute === attribute) || others.length > 0) &&
        <a className="text-link rating-link" href={studyHref(profile, attribute)}>Open this pairing in Evidence <ArrowRight size={15}/></a>}
      <p className="caution">This AI-assisted estimate has not had independent expert review. It cannot predict a person’s behavior. A higher score means more of the named attribute.</p>
      <div className="rating-related">
        <a className="text-link" href={profileUrl}>All 72 attributes for this profile <ArrowRight size={15}/></a>
        <a className="text-link" href={measureUrl}>This attribute across 50 profiles <ArrowRight size={15}/></a>
      </div>
    </div>
    <div className="modal-footer">
      <CopyLink/>
      <button className="action primary" onClick={closeRating}>Back to ratings</button>
    </div>
  </Modal>
}
