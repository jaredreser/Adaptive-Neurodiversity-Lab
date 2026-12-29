import { useLayoutEffect } from 'react'
import { BrainCircuit, CircleHelp, FlaskConical, Footprints, RotateCcw, ScanEye } from 'lucide-react'
import { findAttribute } from './catalog'
import { CopyLink } from './Controls'
import {
  alertOutcomes, alarmCrossover, patchCrossover, patchReturn, residualInfluence, valueFor, type Variable,
} from './models'
import { openDetail, updateFilters } from './navigation'

type Numbers = [number, number]
type Labels = [string, string]
interface Model {
  question: string
  intro: string
  controls: [Variable, Variable]
  labels: Labels
  outcome: string
  unit: string
  predictions: (x: number, setting: number) => Numbers
  limit: (setting: number) => number
  explanation: (x: number, setting: number) => string
  assumptions: string
  test: string
  attributes: string[]
  reading: { name: string, href: string }[]
}

const decimal = (n: number, places = 2) => n.toLocaleString('en-US', { maximumFractionDigits: places })

const foraging: Model = {
  question: 'When should a forager leave a patch?',
  intro: 'Each harvest yields less food. A fresh patch restores the supply, but reaching it takes time.',
  controls: [
    { key: 'travel', label: 'Travel time', initial: 1, min: 0, max: 12, step: 0.5, unit: ' min' },
    { key: 'depletion', label: 'Decline per harvest', initial: 25, min: 5, max: 60, step: 5, unit: '%' },
  ],
  labels: ['Leave after 2 harvests', 'Leave after 6 harvests'],
  outcome: 'Food collected per minute',
  unit: ' units/min',
  predictions: (x, setting) => [patchReturn(2, setting, x).rate, patchReturn(6, setting, x).rate],
  limit: () => 10,
  explanation: (travel, depletion) => {
    const threshold = patchCrossover(depletion)
    const how = travel < threshold ? 'At this distance, leaving sooner yields more food per minute.' :
      'At this distance, staying longer yields more food per minute.'
    return how + ' The two strategies break even at about ' + decimal(threshold) + ' minutes of travel.'
  },
  assumptions: 'One harvest takes one minute. The first yields 10 units of food. Each later harvest yields the previous amount reduced by the selected percentage. Divide the food from a visit by the minutes spent harvesting and traveling. Every patch starts full. This model leaves out uncertainty and energy costs.',
  test: 'Vary travel time and depletion independently for the same participants. Track departure time and reward per minute separately. If early departures never improve returns, even with short trips and rapid depletion, revisit the proposed benefit of leaving sooner.',
  attributes: ['A050', 'A051', 'A070'],
  reading: [
    { name: 'Compare two foraging studies', href: '#/evidence?profile=P002&attribute=A051' },
    { name: 'Read about exploratory choices', href: '#/evidence?attribute=A050' },
  ],
}

const threat: Model = {
  question: 'When is a false alarm worth the cost?',
  intro: 'Two observers see the same 1,000 snakes and sticks on a trail. One raises the alarm on ambiguous cues. The other waits for clear cues. A false alarm costs one unit.',
  controls: [
    { key: 'hazards', label: 'Encounters with snakes', initial: 5, min: 0, max: 50, step: 1, unit: '%' },
    { key: 'penalty', label: 'Cost of a missed snake', initial: 9, min: 1, max: 50, step: 1, unit: '×' },
  ],
  labels: ['Alarm on any cue', 'Alarm on clear cues'],
  outcome: 'Cost per 1,000 encounters',
  unit: ' cost units',
  predictions: (x, setting) => [alertOutcomes(x, setting, true).cost, alertOutcomes(x, setting, false).cost],
  limit: setting => Math.ceil(alertOutcomes(50, setting, false).cost / 400) * 400,
  explanation: (rate, penalty) => {
    const threshold = alarmCrossover(penalty)
    const left = alertOutcomes(rate, penalty, true)
    const right = alertOutcomes(rate, penalty, false)
    const result = left.cost === right.cost ? 'The two rules cost the same here.' :
      (left.cost < right.cost ? 'Acting on ambiguous cues costs less here.' : 'Waiting for clear cues costs less here.')
    return result + ' The break-even point is ' + decimal(threshold) + '% snakes. Changing the alarm rule changes both misses and false alarms, even with identical cues.'
  },
  assumptions: 'A clear cue appears for 70% of snakes and 10% of sticks. A further 20% of each gives an ambiguous cue. The rest give no cue. Each false alarm costs one unit. Multiply missed snakes by their selected cost and add false alarms. Correct decisions carry no cost. These are invented cue frequencies.',
  test: 'Show matched scenes while varying how often a hazard occurs and the cost of a miss. Record checks, hits and false alarms separately. If changing the costs shifts the alarm rule but leaves discrimination intact, extra alarms alone give no reason to infer better detection.',
  attributes: ['A012', 'A038', 'A049', 'A053'],
  reading: [
    { name: 'Read studies on threat responses', href: '#/evidence?topic=Threat+responses' },
    { name: 'Compare anxiety and paranoid traits', href: '#/compare/P013/P044' },
  ],
}

const updating: Model = {
  question: 'What makes an old cue lose influence?',
  intro: 'Hold the delay steady and change the number of intervening updates. Then keep the number of updates fixed and change the delay.',
  controls: [
    { key: 'updates', label: 'Intervening updates', initial: 4, min: 0, max: 12, step: 1, unit: '' },
    { key: 'delay', label: 'Elapsed time', initial: 6, min: 4, max: 16, step: 1, unit: ' sec' },
  ],
  labels: ['Time alone', 'Update count alone'],
  outcome: 'Remaining cue influence',
  unit: '%',
  predictions: (x, setting) => {
    const residual = residualInfluence(x, setting)
    return [residual.byTime, residual.byUpdates]
  },
  limit: () => 100,
  explanation: (updates, delay) => {
    const values = residualInfluence(updates, delay)
    const difference = Math.abs(values.byTime - values.byUpdates)
    return difference < 1e-6 ?
      'Both rules predict the same influence here. Add four updates without changing the delay to see where the predictions diverge.' :
      'The predictions differ by ' + decimal(difference, 1) + ' percentage points. A timing effect at fixed update count would challenge the update-only rule. An update effect at a fixed delay would challenge the time-only rule.'
  },
  assumptions: 'Both rules start with 100% of the cue’s initial influence. One halves that influence every six seconds. The other halves it every four updates. These values illustrate two alternatives. Actual influence could depend on both factors, or follow a different pattern. This is a proposed test inspired by Jared Reser’s Iterative Updating hypothesis.',
  test: 'Measure how an earlier cue biases a later judgment. Cross the number of updates with elapsed time while matching initial cue strength and checking accuracy. Estimate updating speed in a separate task. An item may be replaced quickly and still affect a later judgment.',
  attributes: ['A013', 'A014', 'A061', 'A062'],
  reading: [
    { name: 'Study notes on Iterative Updating', href: '#/evidence?topic=Iterative+Updating' },
    { name: 'Compare two questions about persistence', href: '#/compare/P020/P041' },
  ],
}

const models = {
  foraging: { name: 'Foraging', icon: Footprints, model: foraging },
  threat: { name: 'Threat detection', icon: ScanEye, model: threat },
  updating: { name: 'Memory updating', icon: BrainCircuit, model: updating },
}

function Slider({ control, value }: { control: Variable, value: number }) {
  const display = value + control.unit
  return <div className="slider">
    <label htmlFor={control.key}>{control.label}</label>
    <strong aria-hidden="true">{display}</strong>
    <input type="range" min={control.min} max={control.max} step={control.step} id={control.key} value={value}
      aria-valuetext={display} onChange={e => updateFilters({ [control.key]: e.target.value })}/>
    <small>{control.min}{control.unit}</small>
    <small>{control.max}{control.unit}</small>
  </div>
}

// Tick labels stay in HTML so they remain legible at every aspect ratio.
function Plot({ model, x, setting }: { model: Model, x: number, setting: number }) {
  const [axis] = model.controls
  const ticks = axis.max === 50 ? [0, 10, 20, 30, 40, 50] : [0, 3, 6, 9, 12]
  const max = model.limit(setting)
  const values = model.predictions(x, setting)
  const positions = Array.from({ length: 121 }, (_, i) => model.predictions(axis.max * i / 120, setting))
  const left = x / axis.max * 100 + '%'
  const description = model.labels.map((name, i) => name + ' · ' + decimal(values[i]) + model.unit).join('. ')
  return <figure className="plot">
    <figcaption>{model.outcome}</figcaption>
    <div className="plot-lines" role="img" aria-label={description}>
      {[0, 25, 50, 75, 100].map(level => <div key={level} className="guide" style={{bottom: level + '%'}}>
        <span>{decimal(level * max / 100)}</span>
      </div>)}
      <svg viewBox="0 0 120 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        {model.labels.map((_, i) => <polyline key={i} fill="none" vectorEffect="non-scaling-stroke"
          points={positions.map((pair, j) => j + ',' + (100 - pair[i] * 100 / max)).join(' ')}/>)}
      </svg>
      <div className="cursor" style={{ left }}/>
      {values.map((v, i) => <span className={'pin line-' + i} key={i}
        style={{left, bottom: (v / max) * 100 + '%'}}/>)}
      {ticks.map(n => <span className="axis-point" key={n} style={{left: n / axis.max * 100 + '%'}}>{n}</span>)}
    </div>
    <div className="axis-label">{axis.label}{axis.unit === ' min' ? ' (minutes)' : axis.unit ? ' (%)' : ''}</div>
    <div className="predictions" aria-live="polite" aria-atomic="true">
      {model.labels.map((label, i) => <div className={'line-' + i} key={label}>
        <span><i aria-hidden="true"/>{label}</span>
        <strong>{decimal(values[i])}{model.unit}</strong>
      </div>)}
    </div>
  </figure>
}

function AlarmCounts({ rate, penalty }: { rate: number, penalty: number }) {
  return <table className="alarm-counts">
    <caption>Outcomes for 1,000 encounters</caption>
    <thead><tr><th scope="col">Rule</th><th scope="col">Hits</th><th scope="col">Misses</th><th scope="col">False alarms</th></tr></thead>
    <tbody>{threat.labels.map((label, index) => {
      const counts = alertOutcomes(rate, penalty, index === 0)
      return <tr key={label}><th scope="row">{label}</th><td>{counts.hits}</td>
        <td>{counts.misses}</td><td>{counts.falseAlarms}</td></tr>
    })}</tbody>
  </table>
}

export function Models({ params }: { params: URLSearchParams }) {
  const choice = params.get('case')
  const active = choice === 'threat' || choice === 'updating' ? choice : 'foraging'
  const { model } = models[active]
  const [x, setting] = model.controls.map(control => valueFor(params, control))
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [active])
  return <div className="wrap models">
    <div className="section-title">
      <div><div className="eyebrow"><FlaskConical size={18}/>Hypotheses</div>
        <h1>Interactive models</h1></div>
      <div className="actions"><CopyLink/></div>
    </div>
    <p>These examples use invented numbers to test an idea. They make no predictions about a person or diagnosis.</p>
    <div className="evidence-tabs">
      {Object.entries(models).map(([key, { name, icon: Icon }]) =>
        <a key={key} href={'#/models?case=' + key} aria-current={key === active ? 'page' : undefined}>
          <Icon size={18}/>{name}</a>)}
    </div>
    <section className="model-main">
      <div className="parameters">
        <h2>{model.question}</h2>
        <p>{model.intro}</p>
        <div className="sliders">
          {model.controls.map((item, i) => <Slider key={item.key} control={item} value={i ? setting : x}/>)}
        </div>
        <button className="text-link" onClick={() => updateFilters({ [model.controls[0].key]: '', [model.controls[1].key]: '' })}>
          <RotateCcw size={15}/>Reset values
        </button>
      </div>
      <Plot model={model} x={x} setting={setting}/>
    </section>
    <section className="model-reading">
      <h2>What changes?</h2>
      <p>{model.explanation(x, setting)}</p>
      {active === 'threat' && <AlarmCounts rate={x} penalty={setting}/>}
      <details key={active}>
        <summary>Assumptions and calculations</summary>
        <p>{model.assumptions}</p>
      </details>
      <h2><CircleHelp size={22}/>How could we test this?</h2>
      <p>{model.test}</p>
      <div className="terms">{model.attributes.map(id =>
        <button key={id} onClick={() => openDetail(id)}>{findAttribute(id)!.name}</button>)}</div>
      <div className="reading-links">{model.reading.map(({ name, href }) =>
        <a key={href} className="text-link" href={href}>{name}</a>)}</div>
    </section>
  </div>
}
