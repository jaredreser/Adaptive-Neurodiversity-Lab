import type { KeyboardEvent } from 'react'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Layers, Printer } from 'lucide-react'
import { domains, type Attribute, type Profile } from './catalog'
import { Select } from './Controls'
import { openDetail, publicLink, updatedHash } from './navigation'
import { basisNames, fullGrid, prediction, type Rating, type ratingView } from './ratings'

type View = ReturnType<typeof ratingView>

function HeaderText({ entry }: { entry: Attribute | Profile }) {
  return <button onClick={() => openDetail(entry.id)} aria-haspopup="dialog">
    <span className="code">{entry.id}</span>{entry.name}
  </button>
}

function Value({ item, reason }: { item?: Rating, reason: boolean }) {
  if (!item) return <td className="excluded">
    <span aria-hidden="true">—</span><span className="visually-hidden">Excluded by current filters</span>
  </td>
  const subject = item.profile.name + ' · ' + item.attribute.name
  const interpretation = [basisNames[item.basis], prediction(item),
    item.hypothesis === 'selection' && 'Selection assumption'].filter(Boolean).join(' · ')
  const label = [subject, item.score + item.basis, interpretation].join(' · ')
  return <td data-basis={item.basis}>
    <a className="open-rating" data-id={item.id} href={updatedHash({ cell: item.id })}
      aria-label={reason ? undefined : label} aria-haspopup="dialog" title={reason ? undefined : label + ' · ' + item.rationale}
      onClick={event => {
        if (event.button || event.altKey || event.shiftKey || event.ctrlKey || event.metaKey) return
        event.preventDefault()
        history.pushState({ rating: item.id }, '', event.currentTarget.getAttribute('href'))
        window.dispatchEvent(new Event('hashchange'))
      }}>
      {reason && <span className="visually-hidden">{subject} · </span>}
      <span className="score-badge">{item.score}<small>{item.basis}</small></span>
      {reason && <span className="row-reason">{item.rationale}
        {item.hypothesis === 'selection' && <strong>Selection assumption</strong>}</span>}
      {reason && <span className="visually-hidden"> · {basisNames[item.basis]} · {prediction(item)}</span>}
    </a>
  </td>
}

// Preserve normal tab order and allow direct movement across sparse rows.
function navigate(event: KeyboardEvent<HTMLTableElement>) {
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || !(event.target instanceof HTMLElement)) return
  const from = event.target.closest('td')
  const row = from?.closest('tr')
  if (!from || !row) return
  const move: Record<string, [number, number]> = {
    ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1],
  }
  const direction = move[event.key]
  if (!direction) return
  const { rows } = event.currentTarget
  const [dy, dx] = direction
  let y = row.rowIndex + dy
  let x = from.cellIndex + dx
  while (rows[y]?.cells[x]) {
    const link = rows[y].cells[x].querySelector('a')
    if (link) {
      event.preventDefault()
      link.focus({ preventScroll: true })
      link.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      return
    }
    y += dy
    x += dx
  }
}

// Build compact pages only for the print dialog. Keep the original table
// mounted so that canceling print leaves the active cell and scroll intact.
function DomainPages({ view }: { view: View }) {
  const [printing, setPrinting] = useState(false)
  useEffect(() => {
    const begin = () => flushSync(() => setPrinting(true))
    const end = () => setPrinting(false)
    window.addEventListener('beforeprint', begin)
    window.addEventListener('afterprint', end)
    return () => {
      window.removeEventListener('beforeprint', begin)
      window.removeEventListener('afterprint', end)
    }
  }, [])
  if (!printing) return null
  const label = view.scope === 'all' ? 'All estimates' : view.scope === 'indirect' ? 'Research and indirect' : 'Research only'
  const filters = [label, view.hideFives && '5s hidden', view.hideSelections && 'Selection items hidden'].filter(Boolean)
  return <div className="domain-pages">
    {domains.map((name, n) => {
      const indices = view.columns.flatMap((c, i) => 'domain' in c && c.domain === name ? [i] : [])
      return <section key={name}>
        <div className="sheet-meta"><strong>Adaptive Neurodiversity Lab</strong><span>{filters.join(' · ')} · {n + 1} / {domains.length}</span></div>
        <h2>{name}</h2>
        <p><strong>R</strong> Research-supported direction · <strong>I</strong> Indirect, speculative · <strong>S</strong> Speculative · <strong>-</strong> Filtered out</p>
        <p>Higher means more of the attribute on a scale of 1 to 10. A 5 predicts similar performance. Every magnitude is a judgment.</p>
        <table>
          <thead><tr><th scope="col">Profile</th>
            {indices.map(i => <th scope="col" key={i}><span>{view.columns[i].id}</span>{view.columns[i].name}</th>)}
          </tr></thead>
          <tbody>{view.rows.map(({ entry, cells }) => <tr key={entry.id}>
            <th scope="row"><span>{entry.id}</span> {entry.name}</th>
            {indices.map(i => {
              const r = cells[i]
              return <td key={i}>{r ? <a data-basis={r.basis}
                href={publicLink('#/ratings?profile=' + r.profile_id + '&scope=all&cell=' + r.id)}>{r.score + r.basis}</a> : '-'}</td>
            })}
          </tr>)}</tbody>
        </table>
        <p>AI-assisted hypotheses without independent expert review. Avoid individual predictions, totals and rankings.</p>
        <a href={publicLink(location.hash)}>Open the filtered matrix and sources</a>
      </section>
    })}
  </div>
}

export function RatingTable({ view }: { view: View }) {
  const { mode, rows, columns, topic, domain, first, second, attribute, complete } = view
  const table = useRef<HTMLTableElement>(null)
  const matrix = mode === 'domain'
  const reason = !matrix && !second
  const name = first ? [first.name, second?.name].filter(Boolean).join(' and ') : attribute?.name || topic?.name || domain || fullGrid
  const layout = matrix ? 'matrix' : second ? 'duo' : 'list-ratings'
  function jump(value: string) {
    const column = columns.findIndex(c => 'domain' in c && c.domain === value)
    const head = table.current?.tHead?.rows[0]
    if (head && column >= 0) {
      const target = head.cells[column + 1]
      table.current!.parentElement!.scrollLeft = target.offsetLeft - head.cells[0].offsetWidth
      target.querySelector('button')?.focus({ preventScroll: true })
    }
  }
  return <>
    {complete && <div className="grid-jump screen-only">
      <Select label="Jump to domain" icon={Layers} value="" options={domains} set={jump}/>
      <p>Scroll across to see all 72 columns.</p>
      <button className="text-link" onClick={() => window.print()}><Printer size={15}/>Print by domain</button>
    </div>}
    {complete && <DomainPages view={view}/>}
    <div className="map-scroll rating-scroll" role="region" aria-label="Scrollable ratings" tabIndex={0}>
    <table className={'coverage rating-table ' + layout + (complete ? ' full-grid' : '')} onKeyDown={navigate} ref={table}
      style={matrix ? { minWidth: 'calc(var(--row-label) + ' + columns.length + ' * var(--column-size))' } : undefined}>
      <caption className="visually-hidden">Ratings for {name}. Select a value for its rationale. Dashes mark filtered estimates.</caption>
      <thead><tr><th scope="col">{first ? 'Attribute' : 'Profile'}</th>
        {columns.map(a => <th scope="col" key={a.id}><HeaderText entry={a}/></th>)}
      </tr></thead>
      <tbody>{rows.map(({ entry, cells }) => <tr key={entry.id}>
        <th scope="row"><HeaderText entry={entry}/></th>
        {cells.map((item, i) => <Value item={item} key={columns[i].id} reason={reason}/>)}
      </tr>)}</tbody>
    </table>
    </div>
  </>
}
