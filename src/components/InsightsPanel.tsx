import { Lightbulb } from 'lucide-react'
import { buildInsights } from '../utils/insights'
import { useFinanceStore } from '../store/financeStore'

const toneStyles = {
  neutral: 'border-slate-200 bg-slate-50/90 dark:border-slate-700 dark:bg-slate-800/60',
  positive:
    'border-emerald-200/80 bg-emerald-50/90 dark:border-emerald-900/50 dark:bg-emerald-950/40',
  attention:
    'border-amber-200/80 bg-amber-50/90 dark:border-amber-900/50 dark:bg-amber-950/40',
}

export function InsightsPanel() {
  const transactions = useFinanceStore((s) => s.transactions)
  const insights = buildInsights(transactions)

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/80 dark:bg-slate-900/80">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
          <Lightbulb className="h-5 w-5" aria-hidden />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">Insights</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Quick reads from your current dataset
          </p>
        </div>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {insights.map((item) => (
          <li
            key={item.title}
            className={`rounded-xl border p-4 ${toneStyles[item.tone]}`}
          >
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {item.title}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {item.detail}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
