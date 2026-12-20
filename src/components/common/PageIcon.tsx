import { useId } from 'react'
import { Box, type SxProps, type Theme } from '@mui/material'

export type PageIconName =
  | 'calendar'
  | 'list'
  | 'ocr'
  | 'mail'
  | 'recurring'
  | 'category'
  | 'statistics'

interface Props {
  name: PageIconName
  size?: number
  /** 非アクティブ表示（ボトムナビ用）。彩度を落として薄く表示する */
  muted?: boolean
  sx?: SxProps<Theme>
}

/** ページごとのグラデーション色 [開始, 終了] */
const GRADIENTS: Record<PageIconName, [string, string]> = {
  calendar: ['#7CB87A', '#3E7D3E'],
  list: ['#5FB8A6', '#2F7F78'],
  ocr: ['#F7B87D', '#E07A3F'],
  mail: ['#7FB3E0', '#3D78B8'],
  recurring: ['#B39DDB', '#7058B0'],
  category: ['#F4A3A3', '#D96570'],
  statistics: ['#F2C76B', '#D9902B'],
}

const ACCENT = '#F4A261'
const W = '#FFFFFF'

function Glyph({ name, dark }: { name: PageIconName; dark: string }) {
  switch (name) {
    case 'calendar':
      return (
        <>
          <rect x="10" y="13" width="28" height="25" rx="5" fill={W} />
          <path d="M10 18a5 5 0 0 1 5-5h18a5 5 0 0 1 5 5v2H10z" fill={dark} opacity="0.35" />
          <rect x="16" y="9" width="3.2" height="8" rx="1.6" fill={W} />
          <rect x="28.8" y="9" width="3.2" height="8" rx="1.6" fill={W} />
          <circle cx="16.5" cy="26" r="1.8" fill={dark} opacity="0.45" />
          <circle cx="24" cy="26" r="1.8" fill={dark} opacity="0.45" />
          <circle cx="16.5" cy="32.5" r="1.8" fill={dark} opacity="0.45" />
          <circle cx="30.5" cy="30" r="5" fill={ACCENT} />
          <path
            d="M28.4 27.6l2.1 2.4 2.1-2.4M30.5 30v3.2M28.6 30.6h3.8"
            stroke={W}
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </>
      )
    case 'list':
      return (
        <>
          <rect x="12" y="9" width="24" height="30" rx="4" fill={W} />
          <rect x="12" y="9" width="5" height="30" rx="2.5" fill={dark} opacity="0.3" />
          <circle cx="22" cy="17" r="2.4" fill="#81C784" />
          <path d="M21 17h2M22 16v2" stroke={W} strokeWidth="1" strokeLinecap="round" />
          <rect x="26" y="15.8" width="7" height="2.4" rx="1.2" fill={dark} opacity="0.35" />
          <circle cx="22" cy="24" r="2.4" fill="#E57373" />
          <path d="M21 24h2" stroke={W} strokeWidth="1" strokeLinecap="round" />
          <rect x="26" y="22.8" width="7" height="2.4" rx="1.2" fill={dark} opacity="0.35" />
          <circle cx="22" cy="31" r="2.4" fill="#E57373" />
          <path d="M21 31h2" stroke={W} strokeWidth="1" strokeLinecap="round" />
          <rect x="26" y="29.8" width="5" height="2.4" rx="1.2" fill={dark} opacity="0.35" />
        </>
      )
    case 'ocr':
      return (
        <>
          <path
            d="M15 10h18v27l-3-2-3 2-3-2-3 2-3-2-3 2z"
            fill={W}
            strokeLinejoin="round"
          />
          <rect x="18.5" y="15" width="11" height="2.2" rx="1.1" fill={dark} opacity="0.35" />
          <rect x="18.5" y="20" width="8" height="2.2" rx="1.1" fill={dark} opacity="0.35" />
          <rect x="18.5" y="25" width="11" height="2.2" rx="1.1" fill={dark} opacity="0.35" />
          <rect x="11" y="22.6" width="26" height="2" rx="1" fill={ACCENT} />
          <path
            d="M9 15v-3a3 3 0 0 1 3-3h3M33 9h3a3 3 0 0 1 3 3v3M39 33v3a3 3 0 0 1-3 3h-3M15 39h-3a3 3 0 0 1-3-3v-3"
            stroke={W}
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            opacity="0.85"
          />
        </>
      )
    case 'mail':
      return (
        <>
          <rect x="15" y="10" width="18" height="12" rx="2.5" fill={ACCENT} />
          <rect x="15" y="13" width="18" height="2.4" fill={dark} opacity="0.35" />
          <path d="M9 20.5a3 3 0 0 1 3-3h24a3 3 0 0 1 3 3V35a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z" fill={W} />
          <path
            d="M10 19.5l14 10 14-10"
            stroke={dark}
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeLinejoin="round"
            fill="none"
          />
        </>
      )
    case 'recurring':
      return (
        <>
          <path
            d="M36 21a12.5 12.5 0 0 0-22.5-4.5M12 27a12.5 12.5 0 0 0 22.5 4.5"
            stroke={W}
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M11.5 11.5v6h6" stroke={W} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M36.5 36.5v-6h-6" stroke={W} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="24" cy="24" r="6.5" fill={ACCENT} />
          <path
            d="M21.4 21l2.6 3 2.6-3M24 24v4M21.6 25h4.8"
            stroke={W}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </>
      )
    case 'category':
      return (
        <>
          <path
            d="M10 12.5A2.5 2.5 0 0 1 12.5 10h10.4a3 3 0 0 1 2.1.9l12.1 12.1a3 3 0 0 1 0 4.2l-9.8 9.8a3 3 0 0 1-4.2 0L11 24.9a3 3 0 0 1-.9-2.1z"
            fill={W}
          />
          <circle cx="17" cy="17" r="2.8" fill={dark} opacity="0.45" />
          <path d="M22 26l5-5M25 29l5-5" stroke={ACCENT} strokeWidth="2.4" strokeLinecap="round" />
        </>
      )
    case 'statistics':
      return (
        <>
          <rect x="11" y="27" width="6" height="11" rx="2" fill={W} />
          <rect x="21" y="21" width="6" height="17" rx="2" fill={W} />
          <rect x="31" y="15" width="6" height="23" rx="2" fill={W} />
          <path
            d="M10 22l8-6 6 3 12-9"
            stroke={dark}
            strokeOpacity="0.55"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <circle cx="36" cy="10" r="2.6" fill={W} />
        </>
      )
  }
}

/**
 * 各ページ用のオリジナルアイコン（アプリアイコン風の角丸グラデーション）
 */
export default function PageIcon({ name, size = 32, muted = false, sx }: Props) {
  const gradientId = `page-icon-${name}-${useId().replace(/:/g, '')}`
  const [from, to] = GRADIENTS[name]

  return (
    <Box
      component="span"
      sx={[
        {
          display: 'inline-flex',
          flexShrink: 0,
          width: size,
          height: size,
          filter: muted ? 'grayscale(1)' : 'none',
          opacity: muted ? 0.55 : 1,
          transition: 'filter 0.2s, opacity 0.2s, transform 0.2s',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={from} />
            <stop offset="1" stopColor={to} />
          </linearGradient>
        </defs>
        <rect width="48" height="48" rx="13" fill={`url(#${gradientId})`} />
        <rect width="48" height="24" rx="13" fill={W} opacity="0.12" />
        <Glyph name={name} dark={to} />
      </svg>
    </Box>
  )
}
