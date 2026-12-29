import { useEffect, useState } from 'react'
import { ArrowRight, BookOpen, CheckCircle2, ChevronDown, Download, FlaskConical, WifiOff } from 'lucide-react'
import questionsUrl from '../data/open_questions.csv?url'
import interpretationUrl from '../data/interpretations.csv?url'
import profilesUrl from '../data/profiles.csv?url'
import attributesUrl from '../data/attributes.csv?url'
import { EvidenceDownloads } from './StudyNotes'
import { RatingDownloads } from './Ratings'
import { findAttribute, repository } from './catalog'
import { ExternalLink } from './Controls'
import { openDetail } from './navigation'

const standalone = import.meta.env.MODE === 'standalone'
const questions = [
  {
    title: 'How do we tell a snake from a stick?',
    premise: 'One observer calls out at every curved stick. Another waits for movement. Who spots more snakes, and who raises more false alarms?',
    test: 'In a simulated trail, vary the frequency of snakes and the cost of missing one. Count checks, hits and false alarms separately. Ask how strongly each possible threat affects the observer.',
    focus: ['A012', 'A038', 'A049', 'A053'],
    href: '#/compare/P013/P044',
    link: 'Compare anxiety and paranoid traits',
  },
  {
    title: 'How long does an earlier cue influence a new thought?',
    premise: 'Jared Reser’s Iterative Updating hypothesis raises a question about memory. Could someone replace old information quickly while still feeling its influence?',
    test: 'Present a cue. Change the number of intervening updates independently of elapsed time, then measure how much the cue biases a later judgment. Test capacity, updating speed, persistence and changes in confidence separately.',
    focus: ['A013', 'A061', 'A014', 'A062'],
    href: '#/compare/P020/P041',
    link: 'Compare two questions about persistence',
  },
  {
    title: 'When does deciding sooner help?',
    premise: 'A quick decision can save time, but a mistake may be costly. How does the trade-off change when a clue seems threatening?',
    test: 'Let participants sample evidence while varying the cost of delay. Record samples, decision time and errors. If sampling less fails to save time, or errors outweigh the savings, the proposed advantage disappears.',
    focus: ['A064', 'A053', 'A062'],
    href: '#/compare/P018/P038',
    link: 'Compare a threat scenario and a clinical presentation',
  },
]

function Access() {
  const [ready, setReady] = useState(false)
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    if (!standalone && import.meta.env.PROD && 'serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(() => setReady(true))
    }
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])
  if (standalone) return <p className="access">The catalog is included in this file. Copy link creates a public website link to the same view. External references require internet access.</p>
  return <p className="access">
    {ready && (online ? <CheckCircle2 size={17}/> : <WifiOff size={17}/>)}
    {ready
      ? (online ? 'Catalog ready for offline use.' : 'Reading the offline catalog.') + ' External references require internet access.'
      : 'Download the CSV files to keep a local copy of the catalog.'}
  </p>
}

export function About() {
  return <div className="wrap about">
    <div className="eyebrow"><BookOpen size={18}/>Adaptive Neurodiversity Lab</div>
    <h1>About the lab</h1>
    <p className="lead">When can a cognitive or behavioral tendency help in one situation and impose a cost in another?</p>
    <p>This catalog accompanies Jared Reser’s <ExternalLink href="https://adaptiveneurodiversity.com/">Adaptive Neurodiversity</ExternalLink>. Each comparison starts with a task, its setting and who bears the costs or benefits over time. Present-day differences alone cannot establish an evolutionary adaptation.</p>
    <section>
      <h2>Questions to explore</h2>
      <p>These are proposals for research. Open a question to see how you might test it.</p>
      {questions.map(q => <details key={q.title} name="examples">
        <summary><FlaskConical size={20}/>{q.title}<ChevronDown size={18}/></summary>
        <div className="example">
          <p>{q.premise}</p>
          <p>{q.test}</p>
          <div className="terms">{q.focus.map(id =>
            <button key={id} onClick={() => openDetail(id)}>{findAttribute(id)?.name}</button>)}</div>
          <a className="text-link" href={q.href}>{q.link}<ArrowRight size={16}/></a>
        </div>
      </details>)}
    </section>
    <section>
      <h2>Try a model</h2>
      <p>Change one assumption at a time. These examples use invented values to explore a hypothesis. No parameter comes from an individual or a clinical group.</p>
      <div className="resources">
        <a className="text-link" href="#/models?case=foraging">Patch foraging</a>
        <a className="text-link" href="#/models?case=threat">Threat detection</a>
        <a className="text-link" href="#/models?case=updating">Memory updating</a>
      </div>
    </section>
    <section>
      <h2>How to read the catalog</h2>
      <p><strong>Profiles can overlap.</strong> The seven groups include conditions, traits, states and research scenarios. A person may fit several descriptions or move between states. The drawings are decorative.</p>
      <p><strong>Working interpretations address the original questions.</strong> Open a profile or expand the interpretations in Compare to see what the selected studies suggest, what remains uncertain and how to test the idea. The suggested tests are proposals.</p>
      <p><strong>Attributes describe what to measure.</strong> Each has a definition and an example task. The suggested links in Compare indicate what a research question asks about. An unlisted measure falls outside that question.</p>
      <p><strong>Study notes summarize selected papers.</strong> In the <a className="text-link" href="#/evidence">evidence library</a>, a direct match covers the profile and the attribute. A related study uses a different population, measure or setting. Both can report a difference, mixed results or no clear difference. These labels describe how closely a study fits the question.</p>
      <p><strong>Check the original paper.</strong> The AI-assisted notes draw on abstracts and selected full texts. They have not had independent expert review. Each note links to its source and describes a limitation. <a className="text-link" href="#/evidence?view=questions">Open questions</a> explain why some proposed measures still lack a study note.</p>
      <p><strong>Ratings are hypotheses.</strong> The <a className="text-link" href="#/ratings">ratings matrix</a> opens with research-supported directions. All numbers on the 1–10 scale are AI-assisted judgments. Indirect estimates (I) and speculative judgments (S) are both speculative. A 5 predicts similar performance in a particular setting. It does not establish equivalence.</p>
      <p><strong>Keep the task in view.</strong> This collection is selective. It cannot establish consensus, rank groups, diagnose anyone or estimate an individual’s abilities. Several notes can come from the same paper, and reviews may overlap individual studies.</p>
    </section>
    <section>
      <h2>Data and sources</h2>
      <p>Stable IDs connect profiles, attributes and study notes. The complete map lists every pairing, including those with no study note. The browser handles searches and comparisons locally. When you share a link, it can include filters, search terms and profile IDs.</p>
      <div className="downloads">
        <a className="action" download="profiles.csv" href={profilesUrl}><Download size={16}/>Profiles CSV</a>
        <a className="action" download="attributes.csv" href={attributesUrl}><Download size={16}/>Attributes CSV</a>
        <a className="action" download="interpretations.csv" href={interpretationUrl}><Download size={16}/>Interpretations CSV</a>
        <EvidenceDownloads/>
        <RatingDownloads/>
        <a className="action" href={questionsUrl} download="open_questions.csv"><Download size={16}/>Open questions CSV</a>
      </div>
      <Access/>
      <div className="resources">
        <ExternalLink href={repository + '/blob/main/PROJECT_CONTEXT.md'}>Research brief</ExternalLink>
        <ExternalLink href={repository}>GitHub repository</ExternalLink>
        <ExternalLink href={repository + '/blob/main/LICENSE'}>License</ExternalLink>
        {import.meta.env.PROD && !standalone && <a className="text-link" href="./notices.txt">Software notices</a>}
      </div>
    </section>
  </div>
}
