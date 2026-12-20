import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  ThemeProvider,
  CssBaseline,
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Divider,
  Menu,
  MenuItem,
  Avatar,
  ListItemIcon,
  Paper,
  BottomNavigation,
  BottomNavigationAction,
  useMediaQuery,
  useScrollTrigger,
} from '@mui/material'
import { Menu as MenuIcon, Logout, GridViewRounded } from '@mui/icons-material'
import { Link as RouterLink } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { queryClient } from './lib/queryClient'
import theme from './theme'
import { AuthProvider } from './contexts/AuthProvider'
import { useAuth } from './hooks/useAuth'
import ProtectedRoute from './components/common/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import AuthCallbackPage from './pages/AuthCallbackPage'
import ListPage from './pages/ListPage'
import CalendarPage from './pages/CalendarPage'
import DayDetailPage from './pages/DayDetailPage'
import CategoryPage from './pages/CategoryPage'
import RecurringExpensePage from './pages/RecurringExpensePage'
import OcrPage from './pages/OcrPage'
import StatisticsPage from './pages/StatisticsPage'
import MailPage from './pages/MailPage'
import MicrosoftCallbackPage from './pages/MicrosoftCallbackPage'
import PageIcon, { type PageIconName } from './components/common/PageIcon'

const DRAWER_WIDTH = 260

/** スマホ用ボトムナビゲーションの高さ（safe-area を除く） */
const BOTTOM_NAV_HEIGHT = 64

interface MenuItemDef {
  path: string
  label: string
  shortLabel: string
  icon: PageIconName
  /** スマホのボトムナビに直接表示するか（false は「その他」に入る） */
  primary: boolean
}

const menuItems: MenuItemDef[] = [
  { path: '/list', label: '収支リスト', shortLabel: 'リスト', icon: 'list', primary: true },
  { path: '/mail', label: 'メール読取', shortLabel: 'メール', icon: 'mail', primary: true },
  { path: '/calendar', label: 'カレンダー', shortLabel: 'カレンダー', icon: 'calendar', primary: true },
  { path: '/statistics', label: '統計', shortLabel: '統計', icon: 'statistics', primary: true },
  { path: '/ocr', label: 'レシート読取', shortLabel: 'レシート', icon: 'ocr', primary: false },
  { path: '/recurring', label: '定期支出', shortLabel: '定期支出', icon: 'recurring', primary: false },
  { path: '/categories', label: 'カテゴリ', shortLabel: 'カテゴリ', icon: 'category', primary: false },
]

const isPathActive = (pathname: string, path: string) =>
  pathname === path || (path === '/calendar' && pathname.startsWith('/day/'))

const MORE_VALUE = '__more__'

/** スマホ用：画面下部のタブバー＋「その他」シート */
function MobileBottomNav() {
  const location = useLocation()
  const navigate = useNavigate()
  const [moreOpen, setMoreOpen] = useState(false)

  const primaryItems = menuItems.filter((m) => m.primary)
  const moreItems = menuItems.filter((m) => !m.primary)
  const activePrimary = primaryItems.find((m) => isPathActive(location.pathname, m.path))
  const activeMore = moreItems.find((m) => isPathActive(location.pathname, m.path))
  const value = activePrimary?.path ?? (activeMore || moreOpen ? MORE_VALUE : false)

  return (
    <>
      <Paper
        elevation={0}
        sx={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: (theme) => theme.zIndex.drawer + 2,
          borderTop: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'rgba(255, 255, 255, 0.92)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          pb: 'env(safe-area-inset-bottom)',
        }}
      >
        <BottomNavigation
          showLabels
          value={value}
          onChange={(_, newValue: string) => {
            if (newValue === MORE_VALUE) {
              setMoreOpen((open) => !open)
              return
            }
            setMoreOpen(false)
            navigate(newValue)
          }}
          sx={{
            height: BOTTOM_NAV_HEIGHT,
            backgroundColor: 'transparent',
            '& .MuiBottomNavigationAction-root': {
              minWidth: 0,
              px: 0.5,
              gap: 0.25,
              color: 'text.secondary',
            },
            '& .MuiBottomNavigationAction-label': {
              fontSize: '0.68rem',
              fontWeight: 500,
              '&.Mui-selected': { fontSize: '0.7rem', fontWeight: 700 },
            },
            '& .Mui-selected': { color: 'primary.dark' },
          }}
        >
          {primaryItems.map((item) => {
            const active = value === item.path
            return (
              <BottomNavigationAction
                key={item.path}
                value={item.path}
                label={item.shortLabel}
                icon={
                  <PageIcon
                    name={item.icon}
                    size={28}
                    muted={!active}
                    sx={active ? { transform: 'translateY(-2px) scale(1.08)' } : undefined}
                  />
                }
              />
            )
          })}
          <BottomNavigationAction
            value={MORE_VALUE}
            label={activeMore ? activeMore.shortLabel : 'その他'}
            icon={
              activeMore ? (
                <PageIcon name={activeMore.icon} size={28} />
              ) : (
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: '9px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: moreOpen ? 'primary.main' : 'rgba(0,0,0,0.08)',
                    color: moreOpen ? 'white' : 'text.secondary',
                    transition: 'background-color 0.2s',
                  }}
                >
                  <GridViewRounded sx={{ fontSize: 18 }} />
                </Box>
              )
            }
          />
        </BottomNavigation>
      </Paper>

      {/* 「その他」のボトムシート */}
      <Drawer
        anchor="bottom"
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}
        slotProps={{
          paper: {
            sx: {
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              pb: `calc(${BOTTOM_NAV_HEIGHT}px + env(safe-area-inset-bottom) + 16px)`,
            },
          },
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1, pb: 1.5 }}>
          <Box sx={{ width: 36, height: 4, borderRadius: 2, backgroundColor: 'divider' }} />
        </Box>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 1,
            px: 2,
          }}
        >
          {moreItems.map((item) => {
            const active = isPathActive(location.pathname, item.path)
            return (
              <Box
                key={item.path}
                component={RouterLink}
                to={item.path}
                onClick={() => setMoreOpen(false)}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 1,
                  py: 1.5,
                  borderRadius: 3,
                  textDecoration: 'none',
                  color: active ? 'primary.dark' : 'text.primary',
                  backgroundColor: active ? 'rgba(93, 156, 89, 0.1)' : 'transparent',
                  '&:active': { backgroundColor: 'rgba(93, 156, 89, 0.15)' },
                }}
              >
                <PageIcon name={item.icon} size={48} />
                <Typography variant="caption" sx={{ fontWeight: active ? 700 : 500 }}>
                  {item.label}
                </Typography>
              </Box>
            )
          })}
        </Box>
      </Drawer>
    </>
  )
}

function Navigation() {
  const { user, logout, isAuthenticated } = useAuth()
  const location = useLocation()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const scrolled = useScrollTrigger({ disableHysteresis: true, threshold: 4 })

  const handleDrawerToggle = () => {
    setDrawerOpen(!drawerOpen)
  }

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const handleLogout = () => {
    handleMenuClose()
    logout()
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <>
      {/* AppBar：背景色になじむすりガラス風。スクロールすると境界線と影が出る */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          borderRadius: 0,
          color: 'text.primary',
          backgroundColor: scrolled ? 'rgba(255, 252, 248, 0.82)' : 'rgba(255, 248, 240, 0.6)',
          backdropFilter: 'saturate(180%) blur(16px)',
          WebkitBackdropFilter: 'saturate(180%) blur(16px)',
          borderBottom: '1px solid',
          borderColor: scrolled ? 'rgba(74, 74, 74, 0.08)' : 'transparent',
          boxShadow: scrolled ? '0 4px 20px rgba(62, 125, 62, 0.06)' : 'none',
          transition: 'background-color 0.25s, border-color 0.25s, box-shadow 0.25s',
        }}
      >
        <Toolbar sx={{ minHeight: { xs: 56, sm: 64 }, px: { xs: 2, sm: 3 } }}>
          {!isMobile && (
            <IconButton
              edge="start"
              onClick={handleDrawerToggle}
              aria-label="メニューを開く"
              sx={{
                mr: 1.5,
                color: 'text.secondary',
                '&:hover': { backgroundColor: 'rgba(93, 156, 89, 0.08)', color: 'primary.dark' },
              }}
            >
              <MenuIcon />
            </IconButton>
          )}

          {/* ロゴ */}
          <Box
            component={RouterLink}
            to="/calendar"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              flexGrow: 1,
              textDecoration: 'none',
              color: 'inherit',
              minWidth: 0,
            }}
          >
            <Box
              component="img"
              src="/logo.png"
              alt=""
              sx={{ height: { xs: 26, sm: 30 }, width: 'auto' }}
            />
            <Typography
              sx={{
                fontWeight: 800,
                fontSize: { xs: '1rem', sm: '1.1rem' },
                letterSpacing: '0.12em',
                color: 'primary.dark',
                lineHeight: 1,
              }}
            >
              KAKEKAKEI
            </Typography>
          </Box>

          {/* ユーザーメニュー */}
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box
              component="button"
              type="button"
              onClick={handleMenuOpen}
              aria-label="アカウントメニュー"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                p: 0.5,
                pr: { xs: 0.5, sm: 1.5 },
                border: '1px solid',
                borderColor: 'rgba(74, 74, 74, 0.1)',
                borderRadius: 999,
                backgroundColor: 'rgba(255, 255, 255, 0.7)',
                cursor: 'pointer',
                font: 'inherit',
                color: 'text.primary',
                transition: 'border-color 0.2s, background-color 0.2s',
                '&:hover': { borderColor: 'primary.light', backgroundColor: '#FFFFFF' },
              }}
            >
              <Avatar
                sx={{
                  width: 30,
                  height: 30,
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, #F7B87D 0%, #E08C3F 100%)',
                }}
              >
                {user?.name?.charAt(0) || '?'}
              </Avatar>
              <Typography
                variant="body2"
                sx={{ display: { xs: 'none', sm: 'block' }, fontWeight: 600, fontSize: '0.85rem' }}
              >
                {user?.name}
              </Typography>
            </Box>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              slotProps={{
                paper: {
                  sx: { mt: 1, borderRadius: 3 },
                },
              }}
            >
              <Box sx={{ px: 2, py: 1.5 }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {user?.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {user?.email}
                </Typography>
              </Box>
              <Divider />
              <MenuItem onClick={handleLogout} sx={{ py: 1.5 }}>
                <ListItemIcon>
                  <Logout fontSize="small" />
                </ListItemIcon>
                ログアウト
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      {isMobile && <MobileBottomNav />}

      {/* Drawer（PC・タブレット用） */}
      <Drawer
        variant="temporary"
        open={drawerOpen && !isMobile}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
          },
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: 'auto', py: 2 }}>
          {/* ウェルカムメッセージ */}
          <Box sx={{ px: 3, pb: 2, mb: 2, borderBottom: '1px dashed #E0D5C8' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: 'primary.main' }}>
              ページ一覧
            </Typography>
          </Box>

          <List sx={{ px: 1 }}>
            {menuItems.map((item) => {
              const isSelected = isPathActive(location.pathname, item.path)
              return (
                <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                  <ListItemButton
                    component={RouterLink}
                    to={item.path}
                    selected={isSelected}
                    onClick={handleDrawerToggle}
                    sx={{
                      borderRadius: 3,
                      mx: 1,
                      '&.Mui-selected': {
                        backgroundColor: 'primary.main',
                        color: 'white',
                        '& .MuiListItemIcon-root': {
                          color: 'white',
                        },
                        '&:hover': {
                          backgroundColor: 'primary.dark',
                        },
                      },
                      '&:hover': {
                        backgroundColor: 'rgba(93, 156, 89, 0.1)',
                      },
                    }}
                  >
                    <PageIcon name={item.icon} size={30} sx={{ mr: 2 }} />
                    <ListItemText
                      primary={item.label}
                      slotProps={{
                        primary: {
                          sx: { fontWeight: isSelected ? 600 : 500 },
                        },
                      }}
                    />
                  </ListItemButton>
                </ListItem>
              )
            })}
          </List>
        </Box>
      </Drawer>
    </>
  )
}

function AppContent() {
  const { isAuthenticated } = useAuth()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: 'background.default' }}>
      <Navigation />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          pt: isAuthenticated ? { xs: 9, sm: 10 } : 0,
          pb:
            isAuthenticated && isMobile
              ? `calc(${BOTTOM_NAV_HEIGHT}px + env(safe-area-inset-bottom) + 24px)`
              : 4,
          minHeight: '100vh',
        }}
      >
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          {/* Microsoft連携のコールバック（JWTなしでも表示する） */}
          <Route path="/microsoft/callback" element={<MicrosoftCallbackPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Navigate to="/calendar" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/calendar"
            element={
              <ProtectedRoute>
                <CalendarPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/list"
            element={
              <ProtectedRoute>
                <ListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ocr"
            element={
              <ProtectedRoute>
                <OcrPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mail"
            element={
              <ProtectedRoute>
                <MailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/day/:date"
            element={
              <ProtectedRoute>
                <DayDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/categories"
            element={
              <ProtectedRoute>
                <CategoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recurring"
            element={
              <ProtectedRoute>
                <RecurringExpensePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/statistics"
            element={
              <ProtectedRoute>
                <StatisticsPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/calendar" replace />} />
        </Routes>
      </Box>
    </Box>
  )
}

/** 開発用ツール。スマホ幅ではボトムナビと重なるため表示しない */
function DevTools() {
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  return isMobile ? null : <ReactQueryDevtools initialIsOpen={false} />
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        </AuthProvider>
        <DevTools />
      </ThemeProvider>
    </QueryClientProvider>
  )
}