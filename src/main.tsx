import { StrictMode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import './game/games/robot-route.css'
import App from './App'
import './game/games/light-lab.css'

import './game/waiting-at-lurie.css'
import './game/mobile-accessibility.css'
import './game/playful-premium.css'
import './game/apple-ui.css'
import './game/discovery-games.css'
import './game/features.css'
import './game/mobile-play.css'
import './game/games/sky-dash.css'
import './game/games/robot-art.css'
import './game/polish.css'
import './typography.css'

const root = document.documentElement
// Focus rings are for keyboard and switch users. A tap or click turns them
// off, even where the app then moves focus itself; the next key press turns
// them back on.
root.dataset.keys = 'false'
window.addEventListener('keydown', event => { if (!event.metaKey && !event.ctrlKey) root.dataset.keys = 'true' }, true)
window.addEventListener('pointerdown', () => { root.dataset.keys = 'false' }, true)

// The built page already shows the shelf. Swap in the live one in a single step, with each card's
// fade-in carried on from where it was, then open a game tapped in between.
const cards = () => [...document.querySelectorAll('.game-card')]
const faded = cards().map(card => card.getAnimations()[0]?.currentTime)
flushSync(() => createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
))
cards().slice(0, faded.length).forEach((card, index) => {
  const fade = card.getAnimations()[0]
  if (faded[index] == null) fade?.finish()
  else if (fade) fade.currentTime = faded[index]
})
document.onclick = null
if (root.dataset.tapped) document.getElementById(root.dataset.tapped)?.click()
delete root.dataset.tapped
