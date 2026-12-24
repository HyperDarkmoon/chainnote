import { hashString, initials } from '../lib/thread'

const TONES = ['orange', 'lime', 'lilac', 'sky', 'butter', 'pink'] as const

function toneFor(name: string): (typeof TONES)[number] {
  return TONES[hashString(name) % TONES.length]
}

export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <span className={`avatar avatar--${toneFor(name)} avatar--${size}`} aria-hidden="true">
      {initials(name)}
    </span>
  )
}

export default Avatar
