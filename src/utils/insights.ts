import type { Transaction } from '../types'
import { selectExpenseByCategory, selectMonthlyNet } from '../store/financeStore'
import { formatCurrency } from './format'

export interface InsightItem {
  title: string
  detail: string
  tone: 'neutral' | 'positive' | 'attention'
}

export function buildInsights(transactions: Transaction[]): InsightItem[] {
  const out: InsightItem[] = []
  if (transactions.length === 0) {
    return [
      {
        title: 'No activity yet',
        detail: 'Add transactions as Admin or reset demo data to see insights.',
        tone: 'neutral',
      },
    ]
  }

  const expenses = selectExpenseByCategory(transactions)
  if (expenses.length > 0) {
    const top = expenses[0]!
    out.push({
      title: 'Highest spending category',
      detail: `${top.name} accounts for the largest share of expenses (${formatPctShare(top.value, expenses)} of tracked spending).`,
      tone: 'attention',
    })
  }

  const monthly = selectMonthlyNet(transactions)
  if (monthly.length >= 2) {
    const last = monthly[monthly.length - 1]!
    const prev = monthly[monthly.length - 2]!
    const delta = last.net - prev.net
    const dir = delta >= 0 ? 'up' : 'down'
    out.push({
      title: 'Month-over-month cash flow',
      detail: `Net for ${last.label} is ${formatSigned(last.net)} vs ${formatSigned(prev.net)} prior month (${dir} ${formatSigned(Math.abs(delta))}).`,
      tone: last.net >= 0 ? 'positive' : 'attention',
    })
  } else if (monthly.length === 1) {
    const m = monthly[0]!
    out.push({
      title: 'Monthly snapshot',
      detail: `Net cash flow for ${m.label} is ${formatSigned(m.net)}.`,
      tone: m.net >= 0 ? 'positive' : 'attention',
    })
  }

  const income = transactions
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0)
  const exp = transactions
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0)
  const savingsRate = income > 0 ? ((income - exp) / income) * 100 : 0
  out.push({
    title: 'Savings rate',
    detail:
      income > 0
        ? `Roughly ${savingsRate.toFixed(0)}% of income remains after expenses in the dataset.`
        : 'No income recorded yet — add salary or other income to measure savings rate.',
    tone: savingsRate >= 15 ? 'positive' : 'neutral',
  })

  return out.slice(0, 4)
}

function formatSigned(n: number): string {
  const abs = formatCurrency(Math.abs(n))
  return n >= 0 ? `+${abs}` : `−${abs}`
}

function formatPctShare(value: number, all: { value: number }[]): string {
  const total = all.reduce((s, x) => s + x.value, 0)
  if (total <= 0) return '0%'
  return `${Math.round((value / total) * 100)}%`
}
