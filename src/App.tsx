import { BarChart3, PieChart as PieIcon } from 'lucide-react'
import { HeaderBar } from './components/HeaderBar'
import { BalanceTrendChart } from './components/charts/BalanceTrendChart'
import { SpendingBreakdownChart } from './components/charts/SpendingBreakdownChart'
import { InsightsPanel } from './components/InsightsPanel'
import { SummaryCards } from './components/SummaryCards'
import { TransactionsPanel } from './components/TransactionsPanel'
import { useResolvedTheme } from './hooks/useResolvedTheme'
import { useFinanceStore } from './store/financeStore'

function App() {
  const theme = useFinanceStore((s) => s.theme)
  useResolvedTheme(theme)

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <HeaderBar />
      <main className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6">
        <SummaryCards />

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/80 dark:bg-slate-900/80">
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                <BarChart3 className="h-5 w-5" aria-hidden />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                  Balance trend
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Running balance after each month&apos;s net flow
                </p>
              </div>
            </div>
            <BalanceTrendChart />
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/80 dark:bg-slate-900/80">
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                <PieIcon className="h-5 w-5" aria-hidden />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                  Spending by category
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Expense breakdown across all categories
                </p>
              </div>
            </div>
            <SpendingBreakdownChart />
          </section>
        </div>

        <InsightsPanel />
        <TransactionsPanel />
      </main>

      <footer className="border-t border-slate-200/80 py-8 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-500">
        Demo data for evaluation only · Roles &amp; persistence are simulated in the browser
      </footer>
    </div>
  )
}

export default App
