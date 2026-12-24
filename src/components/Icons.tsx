import type { ReactNode, SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

function Svg({ size = 20, children, ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  )
}

export const LinkIcon = (p: IconProps) => (
  <Svg {...p}><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2" /><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2" /></Svg>
)
export const Copy = (p: IconProps) => (
  <Svg {...p}><rect x="9" y="9" width="11" height="11" rx="2.5" /><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15" /></Svg>
)
export const Check = (p: IconProps) => (
  <Svg {...p}><path d="M4.5 12.5l5 5L19.5 6.5" /></Svg>
)
export const ArrowRight = (p: IconProps) => (
  <Svg {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Svg>
)
export const ArrowDown = (p: IconProps) => (
  <Svg {...p}><path d="M12 5v14M6 13l6 6 6-6" /></Svg>
)
export const Share = (p: IconProps) => (
  <Svg {...p}><circle cx="6" cy="12" r="2.6" /><circle cx="17.5" cy="5.8" r="2.6" /><circle cx="17.5" cy="18.2" r="2.6" /><path d="M8.3 10.8l6.9-3.7M8.3 13.2l6.9 3.7" /></Svg>
)
export const WhatsApp = (p: IconProps) => (
  <Svg {...p}><path d="M4 20l1.4-4.2A8 8 0 1 1 8.2 18.6L4 20z" /><path d="M9 9.2c.3 2.6 2.2 4.5 4.8 4.8.6.1 1.2-.4 1.2-1v-.7l-1.8-.6-.7.9c-1-.5-1.7-1.2-2.2-2.2l.9-.7-.6-1.8h-.7c-.6 0-1.1.6-1 1.3z" /></Svg>
)
export const Mail = (p: IconProps) => (
  <Svg {...p}><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3.5 7.5l8.5 6 8.5-6" /></Svg>
)
export const Qr = (p: IconProps) => (
  <Svg {...p}><rect x="4" y="4" width="6.5" height="6.5" rx="1.2" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" /><path d="M13.5 13.5h2.5v2.5h-2.5zM18.5 13.5H20M13.5 18.5v1.5H16M18.5 17.5H20V20h-1.5" /></Svg>
)
export const Refresh = (p: IconProps) => (
  <Svg {...p}><path d="M20 11a8 8 0 1 0-2.3 6.3M20 5v6h-6" /></Svg>
)
export const Shield = (p: IconProps) => (
  <Svg {...p}><path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6l8-3z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></Svg>
)
export const Clock = (p: IconProps) => (
  <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></Svg>
)
export const Users = (p: IconProps) => (
  <Svg {...p}><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5.2a3.2 3.2 0 0 1 0 5.6M17.5 14.3c2.1.8 3.5 2.9 3.5 5.7" /></Svg>
)
export const WifiOff = (p: IconProps) => (
  <Svg {...p}><path d="M4 4l16 16M8.5 13.5a5 5 0 0 1 7 0M5.5 10.5a9 9 0 0 1 3-2M18.5 10.5a9 9 0 0 0-4.7-2.4M12 18.5h.01" /></Svg>
)
export const Spark = (p: IconProps) => (
  <Svg {...p}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" /></Svg>
)
export const Alert = (p: IconProps) => (
  <Svg {...p}><path d="M12 4l9.5 16.5h-19L12 4zM12 10v4.5M12 17.8h.01" /></Svg>
)
export const Plus = (p: IconProps) => (
  <Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>
)
export const Lock = (p: IconProps) => (
  <Svg {...p}><rect x="5" y="10" width="14" height="10.5" rx="2.2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></Svg>
)
export const Download = (p: IconProps) => (
  <Svg {...p}><path d="M12 4v11M7 11l5 5 5-5M5 20h14" /></Svg>
)
export const ChevronDown = (p: IconProps) => (
  <Svg {...p}><path d="M6 9l6 6 6-6" /></Svg>
)
