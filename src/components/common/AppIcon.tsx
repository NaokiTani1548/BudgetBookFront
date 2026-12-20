import type { ComponentType, ReactNode } from 'react'
import { Box, Typography, type SvgIconProps, type SxProps, type Theme } from '@mui/material'
import {
  EventRounded,
  EventNoteRounded,
  EventRepeatRounded,
  PhotoCameraRounded,
  TipsAndUpdatesRounded,
  SouthWestRounded,
  NorthEastRounded,
  InsightsRounded,
  AccountBalanceWalletRounded,
  SearchRounded,
  EditNoteRounded,
  CurrencyYenRounded,
  CreditCardRounded,
  PaymentsRounded,
  ScheduleRounded,
  TaskAltRounded,
  SellRounded,
  TuneRounded,
  PushPinRounded,
  InboxRounded,
  MenuBookRounded,
  LinkRounded,
  MarkEmailUnreadRounded,
  ReceiptLongRounded,
  WarningAmberRounded,
  DescriptionRounded,
} from '@mui/icons-material'

/** アイコンの色味。PageIcon のグラデーションと揃えている */
const TONES = {
  green: '#4E8E4B',
  teal: '#2F8F86',
  orange: '#E07A3F',
  blue: '#3D78B8',
  purple: '#7058B0',
  pink: '#D45C6A',
  yellow: '#D9902B',
  red: '#D9534F',
  gray: '#8A8A8A',
} as const

type Tone = keyof typeof TONES

const ICONS = {
  calendar: [EventRounded, 'green'],
  schedule: [EventNoteRounded, 'green'],
  recurring: [EventRepeatRounded, 'purple'],
  camera: [PhotoCameraRounded, 'orange'],
  receipt: [ReceiptLongRounded, 'orange'],
  tip: [TipsAndUpdatesRounded, 'yellow'],
  income: [SouthWestRounded, 'green'],
  expense: [NorthEastRounded, 'red'],
  balance: [InsightsRounded, 'blue'],
  wallet: [AccountBalanceWalletRounded, 'green'],
  search: [SearchRounded, 'green'],
  note: [EditNoteRounded, 'teal'],
  result: [DescriptionRounded, 'teal'],
  amount: [CurrencyYenRounded, 'yellow'],
  card: [CreditCardRounded, 'orange'],
  cash: [PaymentsRounded, 'green'],
  planned: [ScheduleRounded, 'orange'],
  actual: [TaskAltRounded, 'green'],
  success: [TaskAltRounded, 'green'],
  tag: [SellRounded, 'pink'],
  settings: [TuneRounded, 'gray'],
  pin: [PushPinRounded, 'gray'],
  empty: [InboxRounded, 'gray'],
  guide: [MenuBookRounded, 'blue'],
  link: [LinkRounded, 'blue'],
  mail: [MarkEmailUnreadRounded, 'blue'],
  warning: [WarningAmberRounded, 'yellow'],
} satisfies Record<string, [ComponentType<SvgIconProps>, Tone]>

export type AppIconName = keyof typeof ICONS

interface Props {
  name: AppIconName
  /** 外枠のサイズ(px)。plain の場合はアイコン自体のサイズ */
  size?: number
  /** soft: 淡い色の角丸背景つき / plain: アイコンのみ */
  variant?: 'soft' | 'plain'
  tone?: Tone
  sx?: SxProps<Theme>
}

/**
 * 見出しやラベル用の小さなアイコン（絵文字の置き換え）
 */
export default function AppIcon({ name, size = 28, variant = 'soft', tone, sx }: Props) {
  const [Icon, defaultTone] = ICONS[name]
  const color = TONES[tone ?? defaultTone]
  const sxList = Array.isArray(sx) ? sx : [sx]

  if (variant === 'plain') {
    return <Icon sx={[{ fontSize: size, color, flexShrink: 0 }, ...sxList]} />
  }

  return (
    <Box
      component="span"
      sx={[
        {
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          width: size,
          height: size,
          borderRadius: `${Math.round(size * 0.3)}px`,
          color,
          backgroundColor: `${color}1F`,
        },
        ...sxList,
      ]}
    >
      <Icon sx={{ fontSize: Math.round(size * 0.62) }} />
    </Box>
  )
}

interface IconLabelProps {
  icon: AppIconName
  children: ReactNode
  size?: number
  variant?: 'soft' | 'plain'
  tone?: Tone
}

/** アイコン＋テキストを横並びにする（見出し・ラベル用） */
export function IconLabel({ icon, children, size, variant = 'soft', tone }: IconLabelProps) {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: variant === 'soft' ? 1 : 0.5,
        verticalAlign: 'middle',
      }}
    >
      <AppIcon name={icon} size={size ?? (variant === 'soft' ? 28 : 16)} variant={variant} tone={tone} />
      <span>{children}</span>
    </Box>
  )
}

/** データがないときの表示 */
export function EmptyState({ message }: { message: ReactNode }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5, py: 1 }}>
      <AppIcon name="empty" size={56} />
      <Typography color="text.secondary" variant="body2">
        {message}
      </Typography>
    </Box>
  )
}
