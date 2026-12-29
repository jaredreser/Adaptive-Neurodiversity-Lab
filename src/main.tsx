import '@fontsource-variable/geist'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './style.css'
import './details.css'
import './evidence.css'
import './models.css'
import './ratings.css'
import './print.css'

createRoot(document.getElementById('root')!).render(<App/>)

if (import.meta.env.PROD && import.meta.env.MODE !== 'standalone' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    console.warn('Offline access is unavailable in this browser.')
  })
}
