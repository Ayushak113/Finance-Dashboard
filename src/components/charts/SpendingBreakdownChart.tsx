import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { selectExpenseByCategory, useFinanceStore } from '../../store/financeStore'
import { formatCurrency } from '../../utils/format'

const COLORS = [
  '#059669',
  '#0d9488',
  '#0891b2',
  '#2563eb',
  '#7c3aed',
  '#db2777',
  '#ea580c',
  '#ca8a04',
]

export function SpendingBreakdownChart() {
  const transactions = useFinanceStore((s) => s.transactions)
  const data = selectExpenseByCategory(transactions)

  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
        No expense categories yet. Record expenses to see the breakdown.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
      <div className="h-56 w-full min-w-0 min-h-[224px] lg:w-1/2">
        <ResponsiveContainer width="100%" height={224} minWidth={0}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={78}
              paddingAngle={2}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="transparent" />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) =>
                formatCurrency(typeof value === 'number' ? value : Number(value))
              }
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid rgb(226 232 240)',
                fontSize: '12px',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="flex flex-1 flex-col gap-2 text-sm">
        {data.map((row, i) => (
          <li
            key={row.name}
            className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2 dark:border-slate-700/80 dark:bg-slate-800/50"
          >
            <span className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: COLORS[i % COLORS.length] }}
              />
              <span className="font-medium text-slate-800 dark:text-slate-100">{row.name}</span>
            </span>
            <span className="tabular-nums text-slate-600 dark:text-slate-300">
              {formatCurrency(row.value)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
