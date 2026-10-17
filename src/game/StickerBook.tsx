import { useEffect, useRef, useState } from 'react'
import { shelf } from './gameList'
import { Icon } from './Icons'
import { play } from './sound'
import { countStickers, PRIZE_COST, type StickerBook as Book } from './stickers'

type View = 'book' | 'ask' | 'ticket'

/** The gift box on the prize ticket: a soft friend like the rest of the cast. */
function PrizeBox() {
  return <svg className="prize-box" viewBox="0 0 120 120" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
    <g className="prize-sparkles" fill="#f2c94c"><path d="M18 30l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/><path d="M102 18l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5Z"/><circle cx="106" cy="62" r="4" fill="#f0a6b8"/><circle cx="12" cy="72" r="3.5" fill="#4cb7c9"/></g>
    <path d="M60 40q-22-26-30-10t30 10q22-26 30-10T60 40Z" fill="#f48fb1" stroke="#c2577f" strokeWidth="3"/>
    <rect x="22" y="56" width="76" height="52" rx="12" fill="#8fd0f5" stroke="#3f8fc4" strokeWidth="3"/>
    <rect x="16" y="40" width="88" height="22" rx="10" fill="#a9dcfa" stroke="#3f8fc4" strokeWidth="3"/>
    <path d="M60 40v68" stroke="#f48fb1" strokeWidth="12"/>
    <g fill="#2f4b66"><circle cx="42" cy="80" r="3.2"/><circle cx="78" cy="80" r="3.2"/></g>
    <g fill="#f3a7b8" opacity=".85"><ellipse cx="34" cy="88" rx="5" ry="3"/><ellipse cx="86" cy="88" rx="5" ry="3"/></g>
    <path d="M52 88q8 7 16 0" fill="none" stroke="#2f4b66" strokeWidth="3"/>
  </svg>
}

/** Every game's sticker in home screen order, and the prize they add up to: enough stickers trade for one small real prize, which empties the book. */
export function StickerBook({ open, onClose, stickers, onTrade }: { open: boolean; onClose: () => void; stickers: Book; onTrade: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [view, setView] = useState<View>('book')
  const [tradedAt, setTradedAt] = useState('')
  const total = countStickers(stickers)
  const ready = total >= PRIZE_COST
  useEffect(() => {
    if (!open) return
    const sheet = dialog.current!
    const overflow = document.body.style.overflow
    setView('book')
    sheet.showModal()
    document.body.style.overflow = 'hidden'
    return () => { sheet.close(); document.body.style.overflow = overflow }
  }, [open])
  // Each step puts focus on its heading, so a screen reader says what changed.
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (open && view !== 'book') heading.current?.focus() }, [open, view])
  const trade = () => {
    setTradedAt(new Date().toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }))
    onTrade(); play('win'); setView('ticket')
  }

  return <dialog ref={dialog} className={`comfort-sheet sticker-sheet sticker-view-${view}`} aria-labelledby="sticker-title"
    onCancel={event => { event.preventDefault(); onClose() }}
    onKeyDown={event => {
      if (event.key !== 'Tab') return
      const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')
      const first = buttons[0], last = buttons[buttons.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }}>
    <div className="comfort-heading"><h2 id="sticker-title" ref={heading} tabIndex={-1}>{view === 'book' ? 'Stickers' : view === 'ask' ? 'Get a prize?' : 'Your prize ticket!'}</h2><button className="icon-button" aria-label="Close stickers" onClick={onClose}><Icon name="close"/></button></div>
    {view === 'book' && <>
      <ul className="sticker-grid">{shelf.map(game => {
        const count = stickers[game.id] ?? 0
        return <li key={game.id} className={count ? 'is-won' : 'is-waiting'}>
          <span className={`sticker-badge theme-${game.color} sticker-${game.id}`} aria-hidden="true"><Icon name={game.icon} size={28} weight="fill"/><span className="sticker-times">×{count}</span></span>
          <strong>{game.name}<span className="sr-only">, won {count} {count === 1 ? 'time' : 'times'}</span></strong>
        </li>
      })}</ul>
      <section className={`prize-meter ${ready ? 'is-ready' : ''}`} aria-label="Prize">
        <span className="prize-meter-gift" aria-hidden="true"><Icon name="gift" size={30} weight="fill"/></span>
        <div>
          <strong>{ready ? 'You can get a prize!' : `${PRIZE_COST - total} more for a prize`}</strong>
          <span className="prize-dots" role="img" aria-label={`${Math.min(total, PRIZE_COST)} of ${PRIZE_COST} stickers`}>{Array.from({ length: PRIZE_COST }, (_, i) => <span key={i} className={i < total ? 'is-filled' : ''}/>)}</span>
        </div>
        {ready && <button className="primary-button prize-trade" onClick={() => setView('ask')}><Icon name="gift" weight="fill"/> Get my prize</button>}
      </section>
      <button className="primary-button" onClick={onClose}>Done <Icon name="check"/></button>
    </>}
    {view === 'ask' && <div className="prize-step">
      <PrizeBox/>
      <p>Trade for <strong>one small prize</strong>.</p>
      <p className="prize-note">Your stickers start again at 0.</p>
      <div className="prize-actions"><button className="secondary-button" onClick={() => setView('book')}>Not yet</button><button className="primary-button" onClick={trade}><Icon name="gift" weight="fill"/> Yes, trade!</button></div>
    </div>}
    {view === 'ticket' && <div className="prize-step">
      <div className="prize-ticket"><PrizeBox/><strong>1 small prize</strong><span>{tradedAt}</span></div>
      <p>Show this at the front desk.</p>
      <button className="primary-button" onClick={onClose}>Done <Icon name="check"/></button>
    </div>}
  </dialog>
}
