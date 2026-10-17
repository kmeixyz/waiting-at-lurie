import { useId } from 'react'
import { FaceShape } from './FriendFace'

export function ColorLabArt() {
  const id = useId().replace(/:/g, '')
  return <svg className="discovery-art color-lab-art" viewBox="0 0 600 420" fill="none" aria-hidden="true">
    <defs>
      {[['rose','#f4b3bb','#d96d86'],['yellow','#f8e6a2','#e1b357'],['blue','#b7d9f1','#73a0c8'],['green','#c8e3c8','#8cb695']].map(([name, light, dark]) => <radialGradient key={name} id={`${id}-${name}`} cx="30%" cy="20%" r="90%"><stop stopColor={light}/><stop offset="1" stopColor={dark}/></radialGradient>)}
      <filter id={`${id}-shadow`} x="-50%" y="-50%" width="200%" height="220%"><feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#4c6557" floodOpacity=".13"/></filter>
    </defs>
    <ellipse cx="314" cy="363" rx="190" ry="19" fill="#4c6557" opacity=".08"/>
    <g filter={`url(#${id}-shadow)`}>
      <rect x="115" y="97" width="140" height="195" rx="38" fill={`url(#${id}-rose)`} transform="rotate(-18 185 194)"/>
      <rect x="311" y="82" width="140" height="195" rx="38" fill={`url(#${id}-blue)`} transform="rotate(20 381 179)"/>
      <rect x="223" y="187" width="156" height="165" rx="42" fill={`url(#${id}-yellow)`} transform="rotate(5 301 270)"/>
      <circle cx="449" cy="315" r="43" fill={`url(#${id}-green)`}/>
    </g>
    <g transform="translate(143 150) rotate(-18 40 24) scale(2)"><FaceShape/></g>
    <g transform="translate(343 132) rotate(20 40 24) scale(2)"><FaceShape/></g>
    <g transform="translate(257 240) rotate(5 44 26) scale(2.2)"><FaceShape mood="wow"/></g>
    <g transform="translate(427 300) scale(1.1)"><FaceShape mood="sleepy"/></g>
  </svg>
}

export function PebbleArt() {
  return <svg className="discovery-art" viewBox="0 0 600 420" aria-hidden="true">
    <ellipse cx="300" cy="357" rx="220" ry="18" fill="#a29d93" opacity=".13"/>
    {[0,1,2].map((jar) => <g key={jar} transform={`translate(${100 + jar * 145},70)`}>
      <path d="M0 0h110v234q0 38-38 38H38Q0 272 0 234Z" fill="#fff" fillOpacity=".65" stroke="#c4cbd0" strokeWidth="3"/>
      {[0,1,2].map((row) => <g key={row} transform={`translate(15,${185-row*76})`}><rect width="80" height="65" rx="27" fill={['#d9868f','#779fc4','#8aaa83'][(row+jar)%3]}/><g transform="translate(14 17) scale(1.3)"><FaceShape/></g></g>)}
    </g>)}
  </svg>
}
