import type { ReactNode } from 'react'
import { Box, Typography } from '@mui/material'
import { keyframes } from '@mui/material/styles'

const spin = keyframes`
  to { transform: rotate(360deg); }
`

const float = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
`

const pulse = keyframes`
  0% { transform: scale(0.85); opacity: 0.55; }
  100% { transform: scale(1.45); opacity: 0; }
`

const dot = keyframes`
  0%, 80%, 100% { transform: scale(0.6); opacity: 0.35; }
  40% { transform: scale(1); opacity: 1; }
`

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
`

interface Props {
  /** メインのメッセージ（デフォルト: 読み込み中） */
  message?: ReactNode
  /** 補足メッセージ */
  subMessage?: ReactNode
  /** 中央に表示する内容（デフォルト: ロゴ） */
  children?: ReactNode
  minHeight?: number | string
}

/**
 * ローディング表示
 * ロゴを中心に、グラデーションのリングが回転するデザイン
 */
export default function Loading({ message = '読み込み中', subMessage, children, minHeight = '50vh' }: Props) {
  return (
    <Box
      role="status"
      aria-live="polite"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight,
        gap: 3,
        animation: `${fadeIn} 0.4s ease-out both`,
        // 一瞬で終わる読み込みではチラつかないよう少し遅らせて表示
        animationDelay: '0.12s',
      }}
    >
      <Box sx={{ position: 'relative', width: 96, height: 96 }}>
        {/* 波紋 */}
        <Box
          sx={{
            position: 'absolute',
            inset: 8,
            borderRadius: '28px',
            backgroundColor: 'primary.light',
            animation: `${pulse} 1.8s ease-out infinite`,
          }}
        />
        {/* 回転するグラデーションリング */}
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            background: 'conic-gradient(from 0deg, rgba(93,156,89,0) 0deg, #7CB87A 140deg, #F4A261 300deg, rgba(244,162,97,0) 360deg)',
            WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 4px), #000 calc(100% - 3px))',
            mask: 'radial-gradient(farthest-side, transparent calc(100% - 4px), #000 calc(100% - 3px))',
            animation: `${spin} 1.1s linear infinite`,
          }}
        />
        {/* 中央のカード */}
        <Box
          sx={{
            position: 'absolute',
            inset: 14,
            borderRadius: '22px',
            backgroundColor: 'background.paper',
            boxShadow: '0 8px 24px rgba(62, 125, 62, 0.18)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            animation: `${float} 2.4s ease-in-out infinite`,
          }}
        >
          {children ?? (
            <Box
              component="img"
              src="/logo.png"
              alt=""
              sx={{ width: 40, height: 40, objectFit: 'contain' }}
            />
          )}
        </Box>
      </Box>

      <Box sx={{ textAlign: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', letterSpacing: '0.08em' }}>
            {message}
          </Typography>
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {[0, 1, 2].map((i) => (
              <Box
                key={i}
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  backgroundColor: i === 1 ? 'secondary.main' : 'primary.main',
                  animation: `${dot} 1.2s ease-in-out infinite`,
                  animationDelay: `${i * 0.16}s`,
                }}
              />
            ))}
          </Box>
        </Box>
        {subMessage && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
            {subMessage}
          </Typography>
        )}
      </Box>
    </Box>
  )
}
