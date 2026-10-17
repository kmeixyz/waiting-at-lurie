/**
 * The little face every game friend wears: two dot eyes, pink cheeks and a smile.
 * Pebbles, paints and color mixes share it, so they belong with the stars, pots and bubbles.
 */
export type FaceMood = 'happy' | 'sleepy' | 'wow'

/** Drawn in a 40 by 24 box, for placing inside a larger picture. */
export function FaceShape({ mood = 'happy', ink = '#3d3350' }: { mood?: FaceMood; ink?: string }) {
  return <g strokeLinecap="round" strokeLinejoin="round">
    {mood === 'sleepy'
      ? <path d="M7 8q3 2.6 6 0M27 8q3 2.6 6 0" fill="none" stroke={ink} strokeWidth="2.2"/>
      : <g fill={ink}><circle cx="10" cy="8" r="2.7"/><circle cx="30" cy="8" r="2.7"/><circle cx="10.9" cy="7.1" r=".9" fill="#fff"/><circle cx="30.9" cy="7.1" r=".9" fill="#fff"/></g>}
    <g fill="#ff9fb5" opacity=".75"><ellipse cx="4.5" cy="15" rx="4" ry="2.5"/><ellipse cx="35.5" cy="15" rx="4" ry="2.5"/></g>
    {mood === 'wow'
      ? <path d="M14 13.5q6 9 12 0Z" fill={ink} stroke={ink} strokeWidth="2"/>
      : <path d={mood === 'sleepy' ? 'M17 16h6' : 'M14.5 14q5.5 5.5 11 0'} fill="none" stroke={ink} strokeWidth="2.2"/>}
  </g>
}

export function FriendFace({ mood, ink }: { mood?: FaceMood; ink?: string }) {
  return <svg className="friend-face" viewBox="0 0 40 24" aria-hidden="true"><FaceShape mood={mood} ink={ink}/></svg>
}
