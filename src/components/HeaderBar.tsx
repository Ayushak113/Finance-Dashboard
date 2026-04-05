import {
  Download,
  Moon,
  RefreshCw,
  Shield,
  Sun,
  SunMoon,
} from 'lucide-react'
import { useFinanceStore } from '../store/financeStore'
import type { ThemeMode, UserRole } from '../types'

function exportJson(transactions: unknown[]) {
  const blob = new Blob([JSON.stringify(transactions, null, 2)], {
    type: 'application/json',
  })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `transactions-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(a.href)
}

function exportCsv(rows: { date: string; amount: number; category: string; type: string; description: string }[]) {
  const header = ['date', 'amount', 'category', 'type', 'description']
  const lines = [
    header.join(','),
    ...rows.map((r) =>
      [r.date, r.amount, `"${r.category}"`, r.type, `"${r.description.replace(/"/g, '""')}"`].join(
        ',',
      ),
    ),
  ]
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}

const roleLabels: Record<UserRole, string> = {
  viewer: 'Viewer (read-only)',
  admin: 'Admin (full access)',
}

const themeIcons: Record<ThemeMode, typeof Sun> = {
  light: Sun,
  dark: Moon,
  system: SunMoon,
}

export function HeaderBar() {
  const transactions = useFinanceStore((s) => s.transactions)
  const role = useFinanceStore((s) => s.role)
  const setRole = useFinanceStore((s) => s.setRole)
  const theme = useFinanceStore((s) => s.theme)
  const setTheme = useFinanceStore((s) => s.setTheme)
  const resetToSeed = useFinanceStore((s) => s.resetToSeed)

  const cycleTheme = () => {
    const order: ThemeMode[] = ['light', 'dark', 'system']
    const i = order.indexOf(theme)
    setTheme(order[(i + 1) % order.length]!)
  }

  const ThemeIcon = themeIcons[theme]

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-950/85">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/20">
            <Shield className="h-5 w-5" aria-hidden />
          </div>
          <div className="text-left">
            <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              Finance Dashboard
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Track balances, spending, and cash flow
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="role-select">
            Role
          </label>
          <select
            id="role-select"
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="viewer">{roleLabels.viewer}</option>
            <option value="admin">{roleLabels.admin}</option>
          </select>

          <button
            type="button"
            onClick={cycleTheme}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            title={`Theme: ${theme}`}
          >
            <ThemeIcon className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline capitalize">{theme}</span>
          </button>

          <div className="hidden h-8 w-px bg-slate-200 sm:block dark:bg-slate-700" />

          <button
            type="button"
            onClick={() => exportJson(transactions)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-4 w-4" aria-hidden />
            JSON
          </button>
          <button
            type="button"
            onClick={() => exportCsv(transactions)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-4 w-4" aria-hidden />
            CSV
          </button>

          <button
            type="button"
            onClick={() => {
              if (confirm('Reset all data to the demo seed?')) resetToSeed()
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-900 transition hover:bg-amber-100 dark:border-amber-900/50 dark:bg-amber-950/50 dark:text-amber-100 dark:hover:bg-amber-950"
            title="Restore demo data"
          >
            <RefreshCw className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Reset demo</span>
          </button>
        </div>
      </div>
    </header>
  )
}
