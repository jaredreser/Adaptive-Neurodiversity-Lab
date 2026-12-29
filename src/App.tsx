import { useEffect, useLayoutEffect, useState } from 'react'
import { ArrowUp, ArrowUpRight, Moon, Sun } from 'lucide-react'
import { repository, type Profile } from './catalog'
import { compareHref, pages, useRoute, type Page } from './navigation'
import { Catalog } from './Catalog'
import { Detail } from './Detail'
import { Compare, Tray, Picker } from './Compare'
import mark from './mark.svg'
import { LightMode } from './Artwork'
import { Models } from './Models'
import { Evidence } from './Evidence'
import { Ratings } from './Ratings'
import { About } from './About'

function Header({ page, compareLink, choosePartner, light, switchTheme }: {
  page: Page, compareLink: string, choosePartner?: () => void, light: boolean, switchTheme: () => void
}) {
  return <header>
    <div className="wrap navbar">
      <a href="#/profiles" className="brand">
        <img width="44" height="40" src={mark} alt="" />
        Adaptive Neurodiversity Lab
      </a>
      <nav aria-label="Main">
        {Object.entries(pages).map(([id, name]) =>
          <a href={id === 'compare' ? compareLink : '#/' + id} key={id}
            onClick={id === 'compare' && choosePartner ? e => {
              if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
              e.preventDefault()
              choosePartner()
            } : undefined}
            aria-current={id === page ? 'page' : undefined}>{name}</a>)}
      </nav>
      <div className="nav-tools">
        <button className="icon-btn" aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'}
          onClick={switchTheme}>{light ? <Moon size={19}/> : <Sun size={20}/>}</button>
        <a href={repository} className="github" aria-label="GitHub repository" target="_blank" rel="noopener noreferrer">
          <svg width="19" height="19" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.61 7.61 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/>
          </svg>
          <span>GitHub</span><ArrowUpRight size={14}/>
        </a>
      </div>
    </div>
  </header>
}

function Footer() {
  return <footer>
    <div className="wrap">
      <p>Findings describe specific groups and tasks. This site cannot assess or diagnose individuals. <a href="#/about">About the lab</a></p>
      <button className="text-link" onClick={() => {
        window.scrollTo(0, 0)
        document.querySelector<HTMLAnchorElement>('header a')?.focus()
      }}>Back to top <ArrowUp size={15}/></button>
    </div>
  </footer>
}

export function App() {
  const { page, detail, pair, params } = useRoute()
  const [light, setLight] = useState(() => {
    try { return localStorage.getItem('anl-theme') === 'light' } catch { return false }
  })
  const [selected, setSelected] = useState<Profile[]>([])
  const [lastComparison, setLastComparison] = useState('#/compare')
  const [picking, setPicking] = useState<{ first: Profile, compare: boolean }>()
  const currentPair = compareHref(...pair, {
    measure: params.get('measure'), interpretations: params.get('interpretations') === 'open',
  })
  const [replacement, setReplacement] = useState<Profile>()
  const selection = {
    selected,
    toggle(profile: Profile) {
      if (page === 'compare') setPicking({ first: profile, compare: true })
      else if (selected.includes(profile)) setSelected(selected.filter(item => item !== profile))
      else if (selected.length === 2) setReplacement(profile)
      else setSelected([...selected, profile])
    },
  }
  useLayoutEffect(() => {
    const theme = light ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('anl-theme', theme) } catch { /* Private browsing can disable storage. */ }
  }, [light])
  useEffect(() => {
    const title = page === 'compare' ? pair.map(p => p.name).join(' and ') : pages[page]
    document.title = (detail?.name || title) + ' · Adaptive Neurodiversity Lab'
  }, [page, detail, pair])
  useLayoutEffect(() => {
    if (page === 'compare') {
      setLastComparison(currentPair)
      setSelected([])
    }
  }, [page, currentPair])
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
    if (!document.querySelector('dialog[open]')) document.querySelector('main')?.focus({ preventScroll: true })
    setPicking(undefined)
    setReplacement(undefined)
  }, [page, params.get('view')])
  const compareLink = selected.length === 2 ? compareHref(selected[0], selected[1]) :
    selected.length ? '#/compare/' + selected[0].id : lastComparison
  return <LightMode.Provider value={light}>
    <a href="#main" className="skip" onClick={e => {
      e.preventDefault()
      document.querySelector('main')?.focus()
    }}>Skip to content</a>
    <Header page={page} light={light} switchTheme={() => setLight(!light)} compareLink={compareLink}
      choosePartner={selected.length === 1 ? () => setPicking({ first: selected[0], compare: true }) : undefined} />
    <main id="main" tabIndex={-1}>
      {page === 'about' ? <About/> :
        page === 'compare' ? <Compare pair={pair} params={params} /> :
        page === 'ratings' ? <Ratings params={params}/> :
        page === 'models' ? <Models params={params}/> :
        page === 'evidence' ? <Evidence params={params}/> :
        <Catalog isProfiles={page === 'profiles'} params={params} selection={selection}/>}
    </main>
    <Footer/>
    {page !== 'compare' && selected.length > 0 &&
      <Tray selection={selection} choose={() => setPicking({ first: selected[0], compare: false })} />}
    {detail && <Detail key={detail.id} entry={detail} selection={selection} />}
    {picking && <Picker except={picking.first} close={() => setPicking(undefined)}
      choose={p => {
        if (picking.compare) location.hash = compareHref(picking.first, p)
        else setSelected([picking.first, p])
        setPicking(undefined)
      }} />}
    {replacement && <Picker options={selected} close={() => setReplacement(undefined)}
      choose={p => {
        setSelected(selected.map(item => item === p ? replacement : item))
        setReplacement(undefined)
      }} />}
  </LightMode.Provider>
}
