import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Icon } from '../Icons'
import { useGame, useGameDelay } from '../useGame'
import { play } from '../sound'
import { LightBulb, LightMirror, LightStar, LightSun, LightWall } from './LightArt'
import { lightHint, lightPuzzles, lightRuns, sparkGap, traceLight, turnMirror, type Mirror } from './lightLabLogic'

export function LightLab({ start = 0, onPuzzle }: { start?: number; onPuzzle?: (index: number) => void }) {
  const { paused, report, finish } = useGame()
  const [puzzleIndex, setPuzzleIndex] = useState(start)
  const puzzle = lightPuzzles[puzzleIndex]!
  const [history, setHistory] = useState<readonly Mirror[][]>([[...puzzle.initial]])
  const [hint, setHint] = useState<number | null>(null)
  const board = history[history.length - 1]!
  const beam = traceLight(board, puzzle)
  const coachMirror = beam.solved ? null : lightHint(board, puzzle)
  const turns = history.length - 1
  const firstMirror = useRef<HTMLButtonElement>(null)
  const resetFocus = useRef(false)
  const location = (at: number) => `row ${Math.floor(at / puzzle.size) + 1}, column ${at % puzzle.size + 1}`

  useEffect(() => {
    report(beam.solved ? `Lit up in ${turns} ${turns === 1 ? 'turn' : 'turns'}` : `${puzzle.name}: ${turns} ${turns === 1 ? 'turn' : 'turns'}`)
  }, [beam.solved, puzzle.name, turns, report])
  useEffect(() => {
    if (resetFocus.current && !paused) { resetFocus.current = false; firstMirror.current?.focus({ preventScroll: true }) }
  }, [history, paused])

  const turn = (index: number) => {
    if (paused || beam.solved) return
    const next = turnMirror(board, index)
    setHistory(previous => [...previous, [...next]])
    setHint(null)
    const after = traceLight(next, puzzle)
    play(after.solved ? 'good' : after.lit.length > beam.lit.length ? 'star' : 'tap')
  }
  const reset = (index: number) => {
    if (paused) return
    setPuzzleIndex(index); onPuzzle?.(index); setHistory([[...lightPuzzles[index]!.initial]]); setHint(null)
    resetFocus.current = true
  }
  const showHint = () => {
    if (paused || beam.solved) return
    setHint(lightHint(board, puzzle))
  }
  // Every lit board is a win of its own, with its own sticker; after a beat to see it glow, the finish screen offers the next one.
  useGameDelay(() => finish(`${puzzle.name} lit up!`), beam.solved ? 1100 : null, `${puzzleIndex}:${history.length}`)
  const litCount = beam.lit.length
  // One short line: what to do now, or how it is going.
  const message = beam.solved ? 'You did it!'
    : hint !== null ? 'Turn the glowing mirror.'
    : !turns ? 'Tap a mirror to turn it.'
    : beam.stop === 'receiver' ? 'So close! Light every star.'
    : beam.stop === 'wall' ? 'Bonk, a wall! Try another mirror.'
    : litCount ? `${litCount} of 3 stars! Keep going.` : 'Try another mirror.'
  const stopMessage = { edge: 'The beam leaves the board.', wall: 'The beam meets a wall.', source: 'The beam returns to Start.', loop: 'The beam goes around in a loop.', receiver: beam.solved ? 'Goal reached.' : 'Goal reached before every star.' }[beam.stop]
  const sparks = lightRuns(beam.points)
  const points = beam.points.map(point => point.join(',')).join(' ')

  return <div className="discovery-game light-game">
    <div className="mini-game-heading"><div><h2>{puzzle.name}</h2></div><span className="mini-game-count light-count" role="img" aria-label={`${litCount} of 3 stars lit`}>{[0, 1, 2].map(star => <LightStar key={star} lit={star < litCount}/>)}</span></div>
    <div className="puzzle-picker" role="group" aria-label="Choose a light puzzle">{lightPuzzles.map((entry, index) => <button key={entry.name} disabled={paused || beam.solved} aria-pressed={index === puzzleIndex} onClick={() => reset(index)}>{entry.name}</button>)}</div>
    <div className="light-map">
      <div className={`light-board ${beam.solved ? 'light-solved' : ''}`} role="group" aria-label={`${puzzle.name}, 5 by 5 light board`}>
        <svg className="light-beam" viewBox="0 0 5 5" aria-hidden="true"><polyline points={points} className="light-beam-halo"/><polyline points={points} className="light-beam-core"/></svg>
        {/* Each straight run is its own strip that only slides, so the compositor moves the sparks without repainting the board. */}
        <div key={points} className="light-sparks" aria-hidden="true">{sparks.map(({ x, y, angle, length, offset }, index) => <span key={index} style={{ left: `${x / puzzle.size * 100}%`, top: `${y / puzzle.size * 100}%`, width: `${length / puzzle.size * 100}%`, transform: `rotate(${angle}deg)` }}>
          <svg viewBox={`0 -.05 ${length + sparkGap} .1`} style={{ left: `${-sparkGap / length * 100}%`, width: `${(length + sparkGap) / length * 100}%`, '--spark-gap': `${sparkGap / (length + sparkGap) * 100}%` } as CSSProperties}><line x2={length + sparkGap} strokeDashoffset={offset}/></svg>
        </span>)}</div>
        {Array.from({ length: puzzle.size ** 2 }, (_, at) => {
          const mirror = puzzle.mirrors.indexOf(at), target = puzzle.targets.indexOf(at)
          const lit = beam.lit.includes(at)
          if (mirror !== -1) return <button ref={mirror === 0 ? firstMirror : undefined} key={at} className={`light-cell light-mirror ${hint === mirror ? 'light-hinted' : ''}`} disabled={paused || beam.solved} data-coach={mirror === coachMirror || undefined} aria-label={`Mirror ${mirror + 1}, ${location(at)}, ${board[mirror] === '/' ? 'slash' : 'backslash'}${hint === mirror ? ', hint' : ''}. Turn mirror.`} onClick={() => turn(mirror)}><LightMirror mirror={board[mirror]!}/></button>
          if (target !== -1) return <div key={at} className={`light-cell light-target ${lit ? 'light-lit' : ''}`} role="img" aria-label={`Star ${target + 1}, ${location(at)}, ${lit ? 'lit' : 'unlit'}`}><span><LightStar lit={lit}/></span></div>
          if (at === puzzle.source || at === puzzle.receiver) {
            const start = at === puzzle.source
            return <div key={at} className={`light-cell light-endpoint ${start || beam.stop === 'receiver' ? 'light-lit' : ''}`} role="img" aria-label={`${start ? 'Start, light shines right' : 'Goal'}, ${location(at)}${!start && beam.stop === 'receiver' ? ', reached' : ''}`}><span>{start ? <LightSun/> : <LightBulb lit={beam.stop === 'receiver'}/>}<b>{start ? 'Start' : 'Goal'}</b></span></div>
          }
          return <div key={at} className={`light-cell ${puzzle.walls.includes(at) ? 'light-wall' : ''}`} role={puzzle.walls.includes(at) ? 'img' : undefined} aria-label={puzzle.walls.includes(at) ? `Wall, ${location(at)}` : undefined} aria-hidden={puzzle.walls.includes(at) ? undefined : true}>{puzzle.walls.includes(at) && <LightWall/>}</div>
        })}
      </div>
    </div>
    <p className="discovery-feedback" role="status">{message}<span className="sr-only"> {litCount} of 3 stars lit. {stopMessage}</span></p>
    <div className="discovery-actions"><button className="secondary-button" disabled={paused || beam.solved || history.length < 2} onClick={() => { setHistory(previous => previous.slice(0, -1)); setHint(null) }}><Icon name="restart" size={18}/> Undo</button><button className="text-button" disabled={paused || beam.solved} onClick={() => reset(puzzleIndex)}>Start fresh</button><button className="secondary-button" disabled={paused || beam.solved} onClick={showHint}><Icon name="sparkle" size={18}/> Hint</button></div>
  </div>
}
