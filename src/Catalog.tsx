import { useRef, useState } from 'react'
import {
  ArrowRight, AudioLines, Blocks, BookOpen, BrainCircuit, ChartNoAxesCombined, ChevronRight,
  Eye, Focus, Footprints, HeartPulse, Hexagon, Layers, LayoutGrid, Lightbulb, List,
  MessageCircle, Network, Orbit, PanelsTopLeft, RefreshCw, SearchX, Shapes, Users, Waves, X,
} from 'lucide-react'
import brain from './brain.webp'
import { accent, profileIndex, Signature } from './Artwork'
import { attributes, domains, groups, kinds, profiles, matches, type Attribute, type Profile } from './catalog'
import { CompareButton, SearchBox, Select, type Selection } from './Controls'
import { openDetail, updateFilters } from './navigation'

const domainIcons = [Eye, Focus, BrainCircuit, Blocks, Lightbulb, MessageCircle,
  HeartPulse, Footprints, Orbit, Network, RefreshCw, Waves]

export function DomainIcon({ domain }: { domain: string }) {
  const Icon = domainIcons[domains.indexOf(domain)] ?? Hexagon
  return <span className="domain-icon" style={accent(domains.indexOf(domain))}><Icon size={24} /></span>
}

function Hero({ isProfiles }: { isProfiles: boolean }) {
  return <div className="hero">
    <div className="wrap">
      <div className="hero-art" aria-hidden="true">
        <div className="grid-lines" />
        <img src={brain} alt="" fetchPriority="high" />
      </div>
      <div className="hero-copy">
        <div className="eyebrow"><AudioLines size={19} />Research catalog</div>
        <h1 className={isProfiles ? '' : 'attribute-title'}>{isProfiles ? 'Profile explorer' : 'Attribute explorer'}</h1>
        <p>{isProfiles
          ? 'Explore cognitive and behavioral profiles, their research questions, and the attributes that connect them.'
          : 'Explore what each attribute measures and how researchers could investigate it in a specific task.'}</p>
        <div className="stats">
          <a href="#/profiles"><Users /> <b>{profiles.length}</b> Profiles</a>
          <a href="#/attributes"><ChartNoAxesCombined /> <b>{attributes.length}</b> Attributes</a>
          <a href="#/attributes?view=domains"><Layers /> <b>{domains.length}</b> Domains</a>
        </div>
      </div>
    </div>
  </div>
}

function ProfileCard({ profile: p, selection }: { profile: Profile, selection: Selection }) {
  return (
    <article className={'card profile' + (selection.selected.includes(p) ? ' selected' : '')}
      style={accent(profileIndex(p.id))}>
      <div className="card-heading">
        <div className="identity">
          <span className="code">{p.id}</span>
          <h2><button className="open" aria-haspopup="dialog" onClick={() => openDetail(p.id)}>{p.name}</button></h2>
          <span className="tag">{p.kind}</span>
        </div>
        <Signature id={p.id} />
      </div>
      <p className="summary">{p.research_question}</p>
      <div className="card-bottom">
        <CompareButton profile={p} selection={selection} />
        <span className="view-link" aria-hidden="true">View profile <ArrowRight size={17}/></span>
      </div>
    </article>
  )
}

function AttributeCard({ attribute: a }: { attribute: Attribute }) {
  return (
    <article className="card attribute" style={accent(domains.indexOf(a.domain))}>
      <div className="card-heading">
        <div className="identity">
          <span className="code">{a.id}</span>
          <h2><button className="open" aria-haspopup="dialog" onClick={() => openDetail(a.id)}>{a.name}</button></h2>
          <span className="tag">{a.domain}</span>
        </div>
        <DomainIcon domain={a.domain} />
      </div>
      <p className="summary">{a.definition}</p>
      <div className="card-bottom">
        <span className="task"><BookOpen size={16} /> Example task</span>
        <ArrowRight size={18} />
      </div>
    </article>
  )
}

function DomainList() {
  return <section className="wrap domains">
    <div className="section-title">
      <h2>Browse by domain</h2><a href="#/attributes" className="text-link">All attributes <ArrowRight size={16}/></a>
    </div>
    <div className="cards grid">
      {domains.map(domain => <a key={domain} className="card domain" href={'#/attributes?domain=' + encodeURIComponent(domain)}>
        <DomainIcon domain={domain} />
        <h3>{domain}</h3>
        <ChevronRight size={18} />
      </a>)}
    </div>
  </section>
}

export function Catalog({ isProfiles, params, selection }: {
  isProfiles: boolean, params: URLSearchParams, selection: Selection
}) {
  const [layout, setLayout] = useState<'grid' | 'list'>('grid')
  const resultsSection = useRef<HTMLElement>(null)
  function filter(changes: Record<string, string>) {
    const position = resultsSection.current?.getBoundingClientRect().top
    if (position && position < 0) window.scrollBy(0, position)
    updateFilters(changes)
  }
  const query = params.get('q') || ''
  const group = params.get('group') || ''
  const kind = params.get('kind') || ''
  const domain = params.get('domain') || ''
  const active = Boolean(query || (isProfiles ? group || kind : domain))
  const results = isProfiles
    ? profiles.filter(p => (!group || group === p.group) && (!kind || kind === p.kind) && matches(p, query))
    : attributes.filter(a => (!domain || domain === a.domain) && matches(a, query))
  const noun = isProfiles ? 'profile' : 'attribute'
  const clear = () => filter({ q: '', group: '', kind: '', domain: '' })
  return <>
    <Hero isProfiles={isProfiles} />
    {!isProfiles && params.get('view') === 'domains' ? <DomainList /> :
      <section ref={resultsSection} className="wrap results" aria-label={isProfiles ? 'Profiles' : 'Attributes'}>
        <div className="toolbar">
          <SearchBox value={query} set={q => filter({q})} placeholder={'Search ' + noun + 's'} shortcut />
          {isProfiles ? <>
            <Select label="All groups" icon={Layers} value={group} options={groups} set={group => filter({group})} />
            <Select label="All types" icon={Shapes} value={kind} options={kinds} set={kind => filter({kind})} />
          </> : <>
            <Select label="All domains" icon={Layers} value={domain} options={domains} set={domain => filter({domain})} />
            <a href="#/attributes?view=domains" className="field browse"><PanelsTopLeft size={17}/><span>Browse domains</span></a>
          </>}
          <div className="layout" role="group" aria-label="Display">
            <button type="button" aria-label="Grid view" aria-pressed={layout === 'grid'} onClick={() => setLayout('grid')}><LayoutGrid size={18}/></button>
            <button type="button" aria-label="List view" aria-pressed={layout === 'list'} onClick={() => setLayout('list')}><List size={21}/></button>
          </div>
        </div>
        <div className={active ? 'result-count' : 'visually-hidden'} role="status">
          <span>{results.length} {noun}{results.length === 1 ? '' : 's'} found</span>
          {isProfiles && group && <button className="filter-tag" onClick={() => filter({ group: '' })}>{group}<X size={14}/></button>}
          {isProfiles && kind && <button className="filter-tag" onClick={() => filter({ kind: '' })}>{kind}<X size={14}/></button>}
          {!isProfiles && domain && <button className="filter-tag" onClick={() => filter({ domain: '' })}>{domain}<X size={14}/></button>}
          {active && <button onClick={clear}>Clear filters <X size={15} /></button>}
        </div>
        <div className={'cards ' + layout}>
          {results.map(item => 'focus' in item
            ? <ProfileCard key={item.id} profile={item} selection={selection} />
            : <AttributeCard key={item.id} attribute={item}/>)}
        </div>
        {!results.length && <div className="empty">
          <SearchX size={32}/>
          <h2>No matching {noun}s</h2>
          <p>Try a different term or clear your filters.</p>
          <button className="action" onClick={clear}>Clear all filters</button>
        </div>}
      </section>}
  </>
}
