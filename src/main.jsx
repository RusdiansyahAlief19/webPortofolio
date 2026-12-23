import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/base.css'
import App from './App.jsx'

// The browser only fetches a font once laid-out text needs it, which here is after React
// has built the whole page. Asking for the fonts the page uses now lets them download
// while it builds, so the first measure of the scroll scenes already has the real text.
const FONTS = {
  'Inter Tight': [300, 400, 500, 600, 700],
  'Hanken Grotesk': [400, 500, 600, 700, 800],
  Poppins: [300, 400, 600],
  Arimo: [400, 700],
  Anton: [400], Gloock: [400], 'Pinyon Script': [400], Silkscreen: [400], VT323: [400],
}
Object.entries(FONTS).forEach(([family, weights]) => weights.forEach((w) => {
  document.fonts?.load(`${w} 16px "${family}"`).catch(() => {})
}))

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
