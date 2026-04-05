import { ArrowDownRight, ArrowUpRight, Wallet } from 'lucide-react'
import { useShallow } from 'zustand/react/shallow'
import { formatCurrency } from '../utils/format'
import { selectSummary, useFinanceStore } from '../store/financeStore'

export function SummaryCards() {
  const summary = useFinanceStore(useShallow((s) => selectSummary(s)))

  const items = [
    {
      label: 'Total balance',
      value: summary.balance,
      icon: Wallet,
      hint: 'Income minus expenses (all time)',
      accent: 'text-slate-900 dark:text-white',
      bg: 'bg-slate-100 dark:bg-slate-800',
    },
    {
      label: 'Income',
      value: summary.totalIncome,
      icon: ArrowUpRight,
      hint: 'Sum of all credits',
      accent: 'text-emerald-700 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-950/50',
    },
    {
      label: 'Expenses',
      value: summary.totalExpenses,
      icon: ArrowDownRight,
      hint: 'Sum of all debits',
      accent: 'text-rose-700 dark:text-rose-400',
      bg: 'bg-rose-50 dark:bg-rose-950/40',
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {items.map(({ label, value, icon: Icon, hint, accent, bg }) => (
        <article
          key={label}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-700/80 dark:bg-slate-900/80"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {label}
              </p>
              <p className={`mt-2 text-2xl font-semibold tabular-nums ${accent}`}>
                {formatCurrency(value)}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
            </div>
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${bg}`}
            >
              <Icon className={`h-5 w-5 ${accent}`} aria-hidden />
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}
