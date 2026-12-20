import { useState, type ReactNode } from 'react'
import {
  Box,
  Paper,
  Typography,
  Checkbox,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Alert,
  Chip,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { Close, Save, Edit } from '@mui/icons-material'
import dayjs from 'dayjs'
import type { OcrItem } from '../../api/ocrApi'
import type { Category, CreateCategoryRequest } from '../../types/category'
import CategorySelectWithCreate from '../category/CategorySelectWithCreate'
import AppIcon from '../common/AppIcon'

const VALID_PAYMENT_METHODS = ['CASH', 'CREDIT_CARD']
const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土']

/** 2026-12-21 → 12/21(月) */
const formatShortDate = (date: string) => {
  const d = dayjs(date)
  return d.isValid() ? `${d.format('M/D')}(${WEEKDAYS[d.day()]})` : date
}

export interface OcrItemWithMeta extends OcrItem {
  id: string
  checked: boolean
  categoryId: string
  isEditing: boolean
}

interface Props {
  items: OcrItem[]
  categories: Category[]
  onCreateCategory: (data: CreateCategoryRequest) => Promise<Category>
  /**
   * 登録処理。登録に成功した項目の id 配列を返すと、それらを一覧から取り除く
   */
  onSubmit: (items: OcrItemWithMeta[]) => void | Promise<void | string[]>
  onCancel: () => void
  submitting: boolean
  /** 見出し（デフォルト: 読み取り結果） */
  title?: string
  /** 各項目の初期チェック状態（デフォルト: すべてチェック） */
  initialChecked?: (item: OcrItem) => boolean
  /** 各項目の下に追加表示する内容 */
  renderItemExtra?: (item: OcrItemWithMeta) => ReactNode
}

export default function OcrResultList({
  items,
  categories,
  onCreateCategory,
  onSubmit,
  onCancel,
  submitting,
  title = '読み取り結果',
  initialChecked,
  renderItemExtra,
}: Props) {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  const [ocrItems, setOcrItems] = useState<OcrItemWithMeta[]>(() =>
    items.map((item, index) => ({
      ...item,
      // 支払方法が読み取れなかった・不明な値の場合は現金をデフォルトにする
      paymentMethod: VALID_PAYMENT_METHODS.includes(item.paymentMethod) ? item.paymentMethod : 'CASH',
      id: `ocr-${index}-${Date.now()}`,
      checked: initialChecked ? initialChecked(item) : true,
      categoryId: categories.length > 0 ? categories[0].id : '',
      isEditing: false,
    }))
  )

  const handleToggle = (id: string) => {
    setOcrItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    )
  }

  const handleToggleAll = (checked: boolean) => {
    setOcrItems((prev) => prev.map((item) => ({ ...item, checked })))
  }

  const handleChangeDescription = (id: string, value: string) => {
    setOcrItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, description: value } : item
      )
    )
  }

  const handleChangeAmount = (id: string, value: number) => {
    setOcrItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, amount: value } : item
      )
    )
  }

  const handleChangeDate = (id: string, value: string) => {
    setOcrItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, expenseDate: value } : item
      )
    )
  }

  const handleChangePaymentMethod = (id: string, value: string) => {
    setOcrItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, paymentMethod: value } : item
      )
    )
  }

  const handleChangeCategoryId = (id: string, value: string) => {
    setOcrItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, categoryId: value } : item
      )
    )
  }

  const handleToggleEdit = (id: string) => {
    setOcrItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isEditing: !item.isEditing } : item
      )
    )
  }

  const handleSubmit = async () => {
    // チェックされている項目を取得
    const checkedItems = ocrItems.filter((item) => item.checked)

    // カテゴリ未選択の項目がないかチェック
    const missingCategory = checkedItems.filter((item) => !item.categoryId)
    if (missingCategory.length > 0) {
      alert('カテゴリが未選択の項目があります。すべての項目にカテゴリを設定してください。')
      return
    }

    console.log('登録する項目:', checkedItems.length, '件')
    console.log('登録データ:', checkedItems)

    const succeededIds = await onSubmit(checkedItems)
    if (Array.isArray(succeededIds) && succeededIds.length > 0) {
      const removed = new Set(succeededIds)
      setOcrItems((prev) => prev.filter((item) => !removed.has(item.id)))
    }
  }

  const checkedCount = ocrItems.filter((item) => item.checked).length
  const allChecked = ocrItems.length > 0 && checkedCount === ocrItems.length
  // カテゴリ未選択の警告
  const missingCategoryCount = ocrItems.filter((item) => item.checked && !item.categoryId).length

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ja-JP', {
      style: 'currency',
      currency: 'JPY',
    }).format(amount)
  }

  return (
    <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3, borderRadius: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>
          {title}（{ocrItems.length}件）
        </Typography>
        <IconButton onClick={onCancel} size="small">
          <Close />
        </IconButton>
      </Box>

      <Alert severity="info" sx={{ mb: 2 }}>
        内容を確認し、カテゴリを選択してください。チェックした項目のみ登録されます。
      </Alert>

      {/* カテゴリ未選択の警告 */}
      {missingCategoryCount > 0 && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {missingCategoryCount}件のチェック済み項目でカテゴリが未選択です。
        </Alert>
      )}

      {/* 全選択 */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Checkbox
          checked={allChecked}
          indeterminate={checkedCount > 0 && !allChecked}
          onChange={(e) => handleToggleAll(e.target.checked)}
        />
        <Typography variant="body2" color="text.secondary">
          すべて選択
        </Typography>
      </Box>

      {/* アイテムリスト */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 1.5, sm: 2 } }}>
        {ocrItems.map((item) => {
          const editForm = (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: 1.5,
              }}
            >
              <TextField
                label="説明"
                value={item.description}
                onChange={(e) => handleChangeDescription(item.id, e.target.value)}
                size="small"
                fullWidth
              />
              <TextField
                label="金額"
                type="number"
                value={item.amount}
                onChange={(e) => handleChangeAmount(item.id, Number(e.target.value))}
                size="small"
                fullWidth
                slotProps={{ htmlInput: { inputMode: 'numeric' } }}
              />
              <TextField
                label="日付"
                type="date"
                value={item.expenseDate}
                onChange={(e) => handleChangeDate(item.id, e.target.value)}
                size="small"
                fullWidth
              />
              <FormControl size="small" fullWidth>
                <InputLabel>支払方法</InputLabel>
                <Select
                  value={item.paymentMethod}
                  label="支払方法"
                  onChange={(e) => handleChangePaymentMethod(item.id, e.target.value)}
                >
                  <MenuItem value="CASH">現金</MenuItem>
                  <MenuItem value="CREDIT_CARD">クレカ</MenuItem>
                </Select>
              </FormControl>
              <CategorySelectWithCreate
                categories={categories}
                value={item.categoryId}
                onChange={(value) => handleChangeCategoryId(item.id, value)}
                onCreateCategory={onCreateCategory}
                type="EXPENSE"
                size="small"
                fullWidth
              />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  size="small"
                  variant={isMobile ? 'contained' : 'text'}
                  fullWidth={isMobile}
                  onClick={() => handleToggleEdit(item.id)}
                  startIcon={<Save />}
                >
                  完了
                </Button>
              </Box>
            </Box>
          )

          const categorySelect = (
            <CategorySelectWithCreate
              categories={categories}
              value={item.categoryId}
              onChange={(value) => handleChangeCategoryId(item.id, value)}
              onCreateCategory={onCreateCategory}
              type="EXPENSE"
              size="small"
              fullWidth
              label="カテゴリを選択"
            />
          )

          const cardSx = {
            borderRadius: 2,
            border: '1px solid',
            borderColor: item.checked
              ? item.categoryId
                ? 'primary.light'
                : 'warning.main'
              : 'divider',
            backgroundColor: item.checked ? 'rgba(232, 106, 51, 0.03)' : 'transparent',
            opacity: item.checked ? 1 : 0.6,
            transition: 'opacity 0.2s, border-color 0.2s',
          }

          // スマホ・PC 共通のカードレイアウト（PC は余白・文字を少し大きく、カテゴリと登録済み支出を横並び）
          return (
            <Box key={item.id} sx={{ ...cardSx, p: { xs: 1.5, sm: 2 } }}>
              {/* 1段目：チェック・説明・編集 */}
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5 }}>
                <Checkbox
                  checked={item.checked}
                  onChange={() => handleToggle(item.id)}
                  size={isMobile ? 'small' : 'medium'}
                  sx={{ p: 0.5, ml: -0.5 }}
                />
                <Typography
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    fontWeight: 600,
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    pt: { xs: 0.5, sm: 0.6 },
                    lineHeight: 1.4,
                    wordBreak: 'break-word',
                  }}
                >
                  {item.description || '（説明なし）'}
                </Typography>
                <IconButton
                  size="small"
                  onClick={() => handleToggleEdit(item.id)}
                  color={item.isEditing ? 'primary' : 'default'}
                  sx={{ mt: { xs: -0.25, sm: 0 }, mr: -0.5 }}
                >
                  {item.isEditing ? <Close fontSize="small" /> : <Edit fontSize="small" />}
                </IconButton>
              </Box>

              {item.isEditing ? (
                <Box sx={{ mt: 1.5 }}>{editForm}</Box>
              ) : (
                <>
                  {/* 2段目：日付・支払方法・金額 */}
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.75,
                      mt: 0.75,
                      mb: 1.25,
                      pl: { xs: 4, sm: 5 },
                    }}
                  >
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: { sm: '0.8rem' } }}>
                      {formatShortDate(item.expenseDate)}
                    </Typography>
                    <Chip
                      label={item.paymentMethod === 'CASH' ? '現金' : 'クレカ'}
                      icon={<AppIcon name={item.paymentMethod === 'CASH' ? 'cash' : 'card'} variant="plain" size={14} />}
                      size="small"
                      sx={{
                        height: { xs: 20, sm: 22 },
                        fontSize: { xs: '0.68rem', sm: '0.72rem' },
                        backgroundColor:
                          item.paymentMethod === 'CASH'
                            ? 'rgba(129, 199, 132, 0.2)'
                            : 'rgba(244, 162, 97, 0.2)',
                      }}
                    />
                    <Typography
                      sx={{
                        ml: 'auto',
                        color: 'error.main',
                        fontWeight: 700,
                        fontSize: { xs: '1.15rem', sm: '1.35rem' },
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {formatCurrency(item.amount)}
                    </Typography>
                  </Box>
                </>
              )}

              {/* 3段目：カテゴリ選択・登録済み支出など（PC は横並び） */}
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', md: renderItemExtra && !item.isEditing ? 'minmax(240px, 2fr) 3fr' : '1fr' },
                  gap: { xs: 0, md: 2 },
                  alignItems: 'start',
                  pl: { xs: 0, sm: 5 },
                  '& > .extra > *': { mt: { md: 0 } },
                }}
              >
                {!item.isEditing && <Box>{categorySelect}</Box>}
                {renderItemExtra && <Box className="extra">{renderItemExtra(item)}</Box>}
              </Box>
            </Box>
          )
        })}
      </Box>

      {/* 登録ボタン：画面下部に追従する操作バー（スマホ・タブレットはボトムナビの上） */}
      <Box
        sx={{
          position: 'sticky',
          bottom: {
            xs: 'calc(64px + env(safe-area-inset-bottom) + 8px)',
            md: 16,
          },
          zIndex: 2,
          mt: { xs: 2, sm: 3 },
          mx: { xs: -1, sm: 0 },
          p: { xs: 1, sm: 1.5 },
          display: 'flex',
          alignItems: 'center',
          gap: { xs: 1, sm: 2 },
          borderRadius: 3,
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(8px)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.12)',
        }}
      >
        {!isMobile && (
          <Typography variant="body2" color="text.secondary" sx={{ mr: 'auto', pl: 1 }}>
            {checkedCount} / {ocrItems.length}件を選択中
          </Typography>
        )}
        <Button variant="outlined" onClick={onCancel} sx={{ flex: '0 0 auto' }}>
          キャンセル
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={checkedCount === 0 || submitting}
          sx={{ flex: { xs: 1, sm: '0 0 auto' }, minWidth: { sm: 180 }, fontWeight: 700 }}
        >
          {submitting ? '登録中...' : `${checkedCount}件を登録`}
        </Button>
      </Box>
    </Paper>
  )
}