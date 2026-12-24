export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#191715" />
      <rect x="6.5" y="15" width="15" height="10" rx="5" stroke="#C9F268" strokeWidth="3.4" transform="rotate(-32 14 20)" />
      <rect x="18.5" y="15" width="15" height="10" rx="5" stroke="#FF5A36" strokeWidth="3.4" transform="rotate(-32 26 20)" />
    </svg>
  )
}

export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <span className={`logo ${light ? 'logo--light' : ''}`}>
      <LogoMark />
      {!compact && (
        <span className="logo__word">
          chainnote<span className="logo__dot">.</span>
        </span>
      )}
    </span>
  )
}
