import { useState } from 'react'
import {
  Box,
  TextField,
  Button,
  Paper,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Collapse,
  Chip,
  ToggleButton,
  ToggleButtonGroup,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { Search, FilterList, Close } from '@mui/icons-material'
import dayjs from 'dayjs'
import type { Category } from '../../types/category'
import type { ExpenseSearchParams } from '../../api/expenseApi'
import AppIcon, { IconLabel } from '../common/AppIcon'

interface Props {
  categories: Category[]
  onSearch: (params: ExpenseSearchParams) => void
  onClear: () => void
  isSearching: boolean
  resultCount?: number
  /** 検索結果の支出合計額 */
  resultTotal?: number
  /** 実際に検索に使った条件（入力途中の値ではなく、検索ボタンを押した時点の値） */
  appliedParams?: ExpenseSearchParams | null
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(amount)

const formatDate = (date: string) => dayjs(date).format('YYYY/M/D')

/** 期間の表示（開始日のみ・終了日のみにも対応） */
const formatPeriod = (from?: string, to?: string) => {
  if (from && to) return `${formatDate(from)} 〜 ${formatDate(to)}`
  if (from) return `${formatDate(from)} 以降`
  if (to) return `${formatDate(to)} まで`
  return ''
}

export default function ExpenseSearchBox({
  categories,
  onSearch,
  onClear,
  isSearching,
  resultCount,
  resultTotal,
  appliedParams,
}: Props) {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  const [keyword, setKeyword] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  const handleSearch = () => {
    onSearch({ keyword, from, to, categoryId, paymentMethod })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  const handleClear = () => {
    setKeyword('')
    setFrom('')
    setTo('')
    setCategoryId('')
    setPaymentMethod('')
    setShowFilters(false)
    onClear()
  }

  const applied = appliedParams ?? {}

  const hasActiveFilters = from || to || categoryId || paymentMethod

  return (
    <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3, borderRadius: 3 }}>
      <Typography variant="h6" sx={{ mb: 2, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
        <IconLabel icon="search">支出を検索</IconLabel>
      </Typography>

      {/* キーワード検索 */}
      <Box sx={{ display: 'flex', gap: 1, mb: showFilters ? 2 : 0 }}>
        <TextField
          placeholder="キーワードで検索（例: ランチ、コンビニ）"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={handleKeyDown}
          size="small"
          fullWidth
        />
        <Button
          variant="contained"
          onClick={handleSearch}
          sx={{ minWidth: { xs: 44, sm: 80 }, whiteSpace: 'nowrap', px: { xs: 1, sm: 2 } }}
        >
          {isMobile ? <Search /> : '検索'}
        </Button>
        <IconButton
          onClick={() => setShowFilters(!showFilters)}
          sx={{
            color: hasActiveFilters ? 'primary.main' : 'text.secondary',
          }}
        >
          <FilterList />
        </IconButton>
      </Box>

      {/* 詳細フィルター */}
      <Collapse in={showFilters}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' },
            gap: 1.5,
            mt: 2,
            pt: 2,
            borderTop: '1px solid',
            borderColor: 'divider',
          }}
        >
          <TextField
            label="開始日"
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            size="small"
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            label="終了日"
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            size="small"
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <FormControl size="small" fullWidth>
            <InputLabel>カテゴリ</InputLabel>
            <Select
              value={categoryId}
              label="カテゴリ"
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <MenuItem value="">すべて</MenuItem>
              {categories.map((cat) => (
                <MenuItem key={cat.id} value={cat.id}>
                  {cat.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Box sx={{ gridColumn: '1 / -1' }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              支払方法
            </Typography>
            <ToggleButtonGroup
              value={paymentMethod}
              exclusive
              onChange={(_, value: string | null) => {
                if (value !== null) setPaymentMethod(value)
              }}
              size="small"
              fullWidth={isMobile}
            >
              <ToggleButton value="">すべて</ToggleButton>
              <ToggleButton value="CASH" sx={{ gap: 0.5 }}>
                <AppIcon name="cash" variant="plain" size={18} tone={paymentMethod === 'CASH' ? undefined : 'gray'} />
                現金
              </ToggleButton>
              <ToggleButton value="CREDIT_CARD" sx={{ gap: 0.5 }}>
                <AppIcon name="card" variant="plain" size={18} tone={paymentMethod === 'CREDIT_CARD' ? undefined : 'gray'} />
                クレカ
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </Box>
      </Collapse>

      {/* 検索中の表示 */}
      {/* 期間を指定して検索したときの合計額 */}
      {isSearching && (appliedParams?.from || appliedParams?.to) && (
        <Box
          sx={{
            mt: 2,
            p: { xs: 1.5, sm: 2 },
            borderRadius: 2.5,
            display: 'flex',
            alignItems: 'center',
            gap: { xs: 1.5, sm: 2 },
            background: 'linear-gradient(135deg, rgba(217, 83, 79, 0.08) 0%, rgba(244, 162, 97, 0.1) 100%)',
            border: '1px solid',
            borderColor: 'rgba(217, 83, 79, 0.2)',
          }}
        >
          <AppIcon name="expense" size={isMobile ? 40 : 48} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 600 }}>
              期間内の支出合計
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              {formatPeriod(appliedParams.from, appliedParams.to)}
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'right' }}>
            <Typography
              sx={{
                color: 'error.main',
                fontWeight: 700,
                fontSize: { xs: '1.35rem', sm: '1.75rem' },
                lineHeight: 1.2,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {formatCurrency(resultTotal ?? 0)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {resultCount ?? 0}件
            </Typography>
          </Box>
        </Box>
      )}

      {isSearching && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2, flexWrap: 'wrap' }}>
          <Chip
            label={`検索結果: ${resultCount}件`}
            color="primary"
            size="small"
          />
          {applied.keyword && (
            <Chip label={`キーワード: ${applied.keyword}`} size="small" variant="outlined" />
          )}
          {applied.from && (
            <Chip label={`開始: ${applied.from}`} size="small" variant="outlined" />
          )}
          {applied.to && (
            <Chip label={`終了: ${applied.to}`} size="small" variant="outlined" />
          )}
          {applied.categoryId && (
            <Chip
              label={`カテゴリ: ${categories.find((c) => c.id === applied.categoryId)?.name || ''}`}
              size="small"
              variant="outlined"
            />
          )}
          {applied.paymentMethod && (
            <Chip
              label={`支払方法: ${applied.paymentMethod === 'CASH' ? '現金' : 'クレカ'}`}
              size="small"
              variant="outlined"
            />
          )}
          <Button
            size="small"
            startIcon={<Close />}
            onClick={handleClear}
            sx={{ ml: 'auto' }}
          >
            クリア
          </Button>
        </Box>
      )}
    </Paper>
  )
}