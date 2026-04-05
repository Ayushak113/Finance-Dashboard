import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { selectMonthlyNet, useFinanceStore } from '../../store/financeStore'
import { formatCurrency } from '../../utils/format'

export function BalanceTrendChart() {
  const transactions = useFinanceStore((s) => s.transactions)
  const data = selectMonthlyNet(transactions)

  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
        No time-series data yet. Add dated transactions to see balance trend.
      </div>
    )
  }

  return (
    <div className="h-72 w-full min-w-0 min-h-[288px]">
      <ResponsiveContainer width="100%" height={288} minWidth={0}>
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="fillBalance" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#059669" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#059669" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: 'currentColor' }}
            className="text-slate-500"
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tickFormatter={(v) => `₹${v / 1000}k`}
            tick={{ fontSize: 11, fill: 'currentColor' }}
            className="text-slate-500"
            tickLine={false}
            axisLine={false}
            width={48}
          />
          <Tooltip
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid rgb(226 232 240)',
              fontSize: '12px',
            }}
            labelStyle={{ fontWeight: 600 }}
            formatter={(value) =>
              formatCurrency(typeof value === 'number' ? value : Number(value))
            }
          />
          <Area
            type="monotone"
            dataKey="balance"
            name="balance"
            stroke="#059669"
            strokeWidth={2}
            fill="url(#fillBalance)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
