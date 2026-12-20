import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Container,
  Typography,
  Box,
  Paper,
  Button,
  Tabs,
  Tab,
  IconButton,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { ArrowBack, ChevronLeft, ChevronRight } from '@mui/icons-material'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { expenseApi } from '../api/expenseApi'
import { incomeApi } from '../api/incomeApi'
import { summaryApi } from '../api/summaryApi'
import { useCategories } from '../hooks/useCategories'
import { useNotification } from '../hooks/useNotification'
import { queryKeys } from '../lib/queryClient'
import ExpenseForm from '../components/expense/ExpenseForm'
import ExpenseList from '../components/expense/ExpenseList'
import ExpenseEditDialog from '../components/expense/ExpenseEditDialog'
import IncomeForm from '../components/income/IncomeForm'
import IncomeList from '../components/income/IncomeList'
import IncomeEditDialog from '../components/income/IncomeEditDialog'
import Loading from '../components/common/Loading'
import Notification from '../components/common/Notification'
import ConfirmDialog from '../components/common/ConfirmDialog'
import type { CreateExpenseRequest, UpdateExpenseRequest } from '../types/expense'
import type { Expense } from '../types/expense'
import type { Income, CreateIncomeRequest, UpdateIncomeRequest } from '../types/income'
import { IconLabel } from '../components/common/AppIcon'
import PageIcon from '../components/common/PageIcon'
import AppIcon from '../components/common/AppIcon'

export default function DayDetailPage() {
  const { date } = useParams<{ date: string }>()
  const navigate = useNavigate()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const queryClient = useQueryClient()

  const [tab, setTab] = useState<'expense' | 'income'>('expense')
  const [deleteExpenseTarget, setDeleteExpenseTarget] = useState<Expense | null>(null)
  const [deleteIncomeTarget, setDeleteIncomeTarget] = useState<Income | null>(null)
  const [editExpenseTarget, setEditExpenseTarget] = useState<Expense | null>(null)
  const [editIncomeTarget, setEditIncomeTarget] = useState<Income | null>(null)

  const { categories: expenseCategories, createCategory: createExpenseCategory } = useCategories('EXPENSE')
  const { categories: incomeCategories, createCategory: createIncomeCategory } = useCategories('INCOME')
  const { notification, showSuccess, showError, hideNotification } = useNotification()

  const currentDate = dayjs(date)

  const invalidateRelated = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.summary.forecast(date!) })
    queryClient.invalidateQueries({ queryKey: ['expenses'] })
    queryClient.invalidateQueries({ queryKey: ['incomes'] })
    queryClient.invalidateQueries({ queryKey: ['calendar'] })
    queryClient.invalidateQueries({ queryKey: queryKeys.summary.currentBalance })
  }

  const { data, isLoading: loading } = useQuery({
    queryKey: queryKeys.summary.forecast(date!),
    queryFn: async () => {
      const [expenseData, incomeData, summaryData] = await Promise.all([
        expenseApi.getByDateRange(date!, date!),
        incomeApi.getByDateRange(date!, date!),
        summaryApi.getForecast(date!),
      ])
      return { expenses: expenseData, incomes: incomeData, summary: summaryData }
    },
    enabled: !!date,
  })

  const expenses = data?.expenses ?? []
  const incomes = data?.incomes ?? []
  const summary = data?.summary ?? null

  const createExpenseMutation = useMutation({
    mutationFn: (reqData: CreateExpenseRequest) => expenseApi.create(reqData),
    onSuccess: () => {
      showSuccess('支出を追加しました')
      invalidateRelated()
    },
    onError: () => showError('支出の追加に失敗しました'),
  })

  const createIncomeMutation = useMutation({
    mutationFn: (reqData: CreateIncomeRequest) => incomeApi.create(reqData),
    onSuccess: () => {
      showSuccess('収入を追加しました')
      invalidateRelated()
    },
    onError: () => showError('収入の追加に失敗しました'),
  })

  const deleteExpenseMutation = useMutation({
    mutationFn: (id: string) => expenseApi.delete(id),
    onSuccess: () => {
      showSuccess('支出を削除しました')
      setDeleteExpenseTarget(null)
      invalidateRelated()
    },
    onError: () => showError('削除に失敗しました'),
  })

  const deleteIncomeMutation = useMutation({
    mutationFn: (id: string) => incomeApi.delete(id),
    onSuccess: () => {
      showSuccess('収入を削除しました')
      setDeleteIncomeTarget(null)
      invalidateRelated()
    },
    onError: () => showError('削除に失敗しました'),
  })

  const updateExpenseMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateExpenseRequest }) => expenseApi.update(id, data),
    onSuccess: () => {
      showSuccess('支出を更新しました')
      setEditExpenseTarget(null)
      invalidateRelated()
    },
    onError: () => showError('支出の更新に失敗しました'),
  })

  const updateIncomeMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateIncomeRequest }) => incomeApi.update(id, data),
    onSuccess: () => {
      showSuccess('収入を更新しました')
      setEditIncomeTarget(null)
      invalidateRelated()
    },
    onError: () => showError('収入の更新に失敗しました'),
  })

  const handleCreateExpense = async (reqData: CreateExpenseRequest) => {
    createExpenseMutation.mutate(reqData)
  }

  const handleCreateIncome = async (reqData: CreateIncomeRequest) => {
    createIncomeMutation.mutate(reqData)
  }

  const handleDeleteExpense = async () => {
    if (!deleteExpenseTarget) return
    deleteExpenseMutation.mutate(deleteExpenseTarget.id)
  }

  const handleDeleteIncome = async () => {
    if (!deleteIncomeTarget) return
    deleteIncomeMutation.mutate(deleteIncomeTarget.id)
  }

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = direction === 'prev'
      ? currentDate.subtract(1, 'day')
      : currentDate.add(1, 'day')
    navigate(`/day/${newDate.format('YYYY-MM-DD')}`)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ja-JP', {
      style: 'currency',
      currency: 'JPY',
    }).format(amount)
  }

  if (loading) return <Loading />

  const dayTotal = {
    income: incomes.reduce((sum, i) => sum + i.amount, 0),
    expense: expenses.reduce((sum, e) => sum + e.amount, 0),
  }

  return (
    <Container maxWidth="lg" sx={{ px: { xs: 1, sm: 2, md: 3 } }}>
      {/* ヘッダー */}
      <Box sx={{ mb: 2 }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/calendar')}
          sx={{ mb: 1 }}
        >
          カレンダーに戻る
        </Button>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton onClick={() => navigateDate('prev')}>
            <ChevronLeft />
          </IconButton>
          <Typography
            variant={isMobile ? 'h5' : 'h4'}
            sx={{ fontWeight: 700, color: 'primary.main' }}
          >
            <PageIcon name="calendar" size={isMobile ? 32 : 40} sx={{ mr: 1.5, verticalAlign: 'middle' }} />
            {currentDate.format('YYYY年M月D日')}
          </Typography>
          <IconButton onClick={() => navigateDate('next')}>
            <ChevronRight />
          </IconButton>
        </Box>
      </Box>

      {/* サマリー */}
      <Paper
        sx={{
          p: { xs: 2, sm: 3 },
          mb: 3,
          display: 'flex',
          justifyContent: 'space-around',
          flexWrap: 'wrap',
          gap: { xs: 1, sm: 2 },
          background: 'linear-gradient(135deg, #FFFFFF 0%, #FFFAF5 100%)',
        }}
      >
        <Box sx={{ textAlign: 'center', minWidth: { xs: '45%', sm: 'auto' } }}>
          <Typography variant="caption" color="text.secondary">
            <IconLabel icon="income" variant="plain">収入</IconLabel>
          </Typography>
          <Typography
            variant={isMobile ? 'body1' : 'h6'}
            sx={{ color: 'success.main', fontWeight: 700 }}
          >
            +{formatCurrency(dayTotal.income)}
          </Typography>
        </Box>
        <Box sx={{ textAlign: 'center', minWidth: { xs: '45%', sm: 'auto' } }}>
          <Typography variant="caption" color="text.secondary">
            <IconLabel icon="expense" variant="plain">支出</IconLabel>
          </Typography>
          <Typography
            variant={isMobile ? 'body1' : 'h6'}
            sx={{ color: 'error.main', fontWeight: 700 }}
          >
            -{formatCurrency(dayTotal.expense)}
          </Typography>
        </Box>
        {summary && (
          <Box sx={{ textAlign: 'center', minWidth: { xs: '100%', sm: 'auto' } }}>
            <Typography variant="caption" color="text.secondary">
              <IconLabel icon="wallet" variant="plain">この日時点の残高</IconLabel>
            </Typography>
            <Typography
              variant={isMobile ? 'body1' : 'h6'}
              sx={{
                color: summary.forecastBalance >= 0 ? 'primary.main' : 'error.main',
                fontWeight: 700,
              }}
            >
              {formatCurrency(summary.forecastBalance)}
            </Typography>
          </Box>
        )}
      </Paper>

      {/* タブ */}
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        sx={{
          mb: 3,
          '& .MuiTab-root': {
            minWidth: { xs: 0, sm: 120 },
            flex: { xs: 1, sm: 'none' },
            fontSize: { xs: '0.875rem', sm: '1rem' },
            px: { xs: 1, sm: 3 },
          },
        }}
      >
        <Tab label={`支出 (${expenses.length})`} icon={<AppIcon name="expense" variant="plain" size={20} sx={{ color: "inherit" }} />} iconPosition="start" sx={{ minHeight: 48 }} value="expense" />
        <Tab label={`収入 (${incomes.length})`} icon={<AppIcon name="income" variant="plain" size={20} sx={{ color: "inherit" }} />} iconPosition="start" sx={{ minHeight: 48 }} value="income" />
      </Tabs>

    {/* フォーム・リスト */}
    {tab === 'expense' ? (
    <>
        <ExpenseForm
        categories={expenseCategories}
        onSubmit={handleCreateExpense}
        onCreateCategory={createExpenseCategory}
        initialDate={date}
        />
        <ExpenseList
        expenses={expenses}
        onEdit={(expense) => setEditExpenseTarget(expense)}
        onDelete={(id) => {
            const target = expenses.find((e) => e.id === id)
            if (target) setDeleteExpenseTarget(target)
        }}
        showDate={false}
        />
    </>
    ) : (
    <>
        <IncomeForm
        categories={incomeCategories}
        onSubmit={handleCreateIncome}
        onCreateCategory={createIncomeCategory}
        initialDate={date}
        />
        <IncomeList
        incomes={incomes}
        onEdit={(income) => setEditIncomeTarget(income)}
        onDelete={(id) => {
            const target = incomes.find((i) => i.id === id)
            if (target) setDeleteIncomeTarget(target)
        }}
        showDate={false}
        />
    </>
    )}

      {/* 編集ダイアログ */}
      <ExpenseEditDialog
        open={!!editExpenseTarget}
        expense={editExpenseTarget}
        categories={expenseCategories}
        onClose={() => setEditExpenseTarget(null)}
        onSubmit={(id, data) => updateExpenseMutation.mutate({ id, data })}
        onCreateCategory={createExpenseCategory}
      />

      <IncomeEditDialog
        open={!!editIncomeTarget}
        income={editIncomeTarget}
        categories={incomeCategories}
        onClose={() => setEditIncomeTarget(null)}
        onSubmit={(id, data) => updateIncomeMutation.mutate({ id, data })}
        onCreateCategory={createIncomeCategory}
      />

      {/* 削除確認ダイアログ */}
      <ConfirmDialog
        open={!!deleteExpenseTarget}
        title="支出の削除"
        message={`「${deleteExpenseTarget?.description || ''}」を削除しますか？`}
        onConfirm={handleDeleteExpense}
        onCancel={() => setDeleteExpenseTarget(null)}
      />

      <ConfirmDialog
        open={!!deleteIncomeTarget}
        title="収入の削除"
        message={`「${deleteIncomeTarget?.description || ''}」を削除しますか？`}
        onConfirm={handleDeleteIncome}
        onCancel={() => setDeleteIncomeTarget(null)}
      />

      {/* 通知 */}
      <Notification
        open={notification.open}
        message={notification.message}
        severity={notification.severity}
        onClose={hideNotification}
      />
    </Container>
  )
}
