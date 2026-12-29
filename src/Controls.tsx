import { ArrowUpRight, Check, ChevronDown, CirclePlus, Copy, Plus, Search, X, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Profile } from './catalog'
import { publicLink } from './navigation'

export function SearchBox({ value, set, placeholder, shortcut = false }: {
  value: string
  set: (value: string) => void
  placeholder: string
  shortcut?: boolean
}) {
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === '/' && !event.ctrlKey && !event.altKey && !event.metaKey &&
        !document.querySelector('dialog[open]') && document.activeElement !== input.current) {
        event.preventDefault()
        input.current?.select()
      }
    }
    if (shortcut) document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [shortcut])
  return (
    <div className="search field">
      <Search size={19} />
      <input type="search" value={value} ref={input} aria-label={placeholder} placeholder={placeholder + '…'}
        aria-keyshortcuts={shortcut ? '/' : undefined}
        onChange={e => set(e.target.value)} autoFocus={!shortcut} />
      {value ? <button className="icon-btn" aria-label="Clear search" onClick={() => {
        set('')
        input.current?.focus()
      }}><X size={18} /></button> : shortcut && <kbd>/</kbd>}
    </div>
  )
}

export function Select({ value, set, options, label, icon: Icon, required = false }: {
  value: string
  set: (value: string) => void
  options: string[]
  label: string
  icon: LucideIcon
  required?: boolean
}) {
  return (
    <label className={'select field' + (value ? ' active' : '')}>
      <Icon size={17} />
      <span>{value || label}</span>
      <ChevronDown size={16} />
      <select aria-label={label} value={value} onChange={e => set(e.target.value)}>
        {!required && <option value="">{label}</option>}
        {options.map(item => <option key={item}>{item}</option>)}
      </select>
    </label>
  )
}

export function ExternalLink({ href, children }: { href: string, children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className="text-link">
    {children}<ArrowUpRight size={15} />
  </a>
}

export function CopyLink() {
  const portable = import.meta.env.MODE === 'standalone'
  const [status, setStatus] = useState('')
  useEffect(() => {
    const timer = window.setTimeout(() => setStatus(''), 2500)
    return () => clearTimeout(timer)
  }, [status])
  async function copy() {
    const url = portable ? publicLink(location.hash) : location.href
    try {
      await navigator.clipboard.writeText(url)
      setStatus('Link copied')
    } catch {
      window.prompt('Copy this link', url)
    }
  }
  return <button className="action" onClick={copy} aria-live="polite" title={portable ? 'Copy link to the public site' : undefined}>
    {status ? <Check size={16} /> : <Copy size={16} />}{status || 'Copy link'}
  </button>
}

export interface Selection {
  selected: Profile[]
  toggle: (p: Profile) => void
}

export function CompareButton({ profile, selection, full }: {
  profile: Profile
  selection: Selection
  full?: boolean
}) {
  const checked = selection.selected.includes(profile)
  const label = checked ? 'Selected' : full ? 'Add to comparison' : 'Compare'
  const Icon = checked ? Check : full ? Plus : CirclePlus
  return (
    <button className={full ? 'action primary' : 'add-btn'} aria-pressed={checked}
      aria-label={checked ? `Selected, remove ${profile.name} from comparison` : `${label} ${profile.name}`}
      onClick={event => {
        selection.toggle(profile)
        if (event.detail === 0 && !checked && !full && selection.selected.length < 2) {
          requestAnimationFrame(() => document.querySelector<HTMLElement>('.tray .primary')?.focus())
        }
      }}>
      <Icon size={16} />{label}
    </button>
  )
}
