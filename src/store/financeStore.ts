import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { seedTransactions } from '../data/seed'
import type {
  SortState,
  ThemeMode,
  Transaction,
  TransactionFilters,
  UserRole,
} from '../types'

const defaultFilters: TransactionFilters = {
  type: 'all',
  category: 'all',
  search: '',
}

const defaultSort: SortState = { field: 'date', dir: 'desc' }

function matchesFilters(t: Transaction, f: TransactionFilters): boolean {
  if (f.type !== 'all' && t.type !== f.type) return false
  if (f.category !== 'all' && t.category !== f.category) return false
  if (f.search.trim()) {
    const q = f.search.toLowerCase()
    const blob = `${t.description} ${t.category} ${t.amount}`.toLowerCase()
    if (!blob.includes(q)) return false
  }
  return true
}

function sortTransactions(list: Transaction[], s: SortState): Transaction[] {
  const out = [...list]
  out.sort((a, b) => {
    if (s.field === 'date') {
      const cmp = a.date.localeCompare(b.date)
      return s.dir === 'asc' ? cmp : -cmp
    }
    const cmp = a.amount - b.amount
    return s.dir === 'asc' ? cmp : -cmp
  })
  return out
}

export interface FinanceState {
  transactions: Transaction[]
  role: UserRole
  theme: ThemeMode
  filters: TransactionFilters
  sort: SortState
  setRole: (role: UserRole) => void
  setTheme: (theme: ThemeMode) => void
  setFilters: (partial: Partial<TransactionFilters>) => void
  resetFilters: () => void
  setSort: (partial: Partial<SortState>) => void
  addTransaction: (t: Omit<Transaction, 'id'>) => void
  updateTransaction: (id: string, patch: Partial<Omit<Transaction, 'id'>>) => void
  resetToSeed: () => void
}

function newId(): string {
  return `tx_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}

export const useFinanceStore = create<FinanceState>()(
  persist(
    (set, get) => ({
      transactions: seedTransactions,
      role: 'viewer',
      theme: 'system',
      filters: defaultFilters,
      sort: defaultSort,

      setRole: (role) => set({ role }),
      setTheme: (theme) => set({ theme }),
      setFilters: (partial) =>
        set({ filters: { ...get().filters, ...partial } }),
      resetFilters: () => set({ filters: defaultFilters }),
      setSort: (partial) => set({ sort: { ...get().sort, ...partial } }),

      addTransaction: (t) =>
        set((s) => ({
          transactions: [{ ...t, id: newId() }, ...s.transactions],
        })),

      updateTransaction: (id, patch) =>
        set((s) => ({
          transactions: s.transactions.map((x) =>
            x.id === id ? { ...x, ...patch } : x,
          ),
        })),

      resetToSeed: () =>
        set({
          transactions: seedTransactions,
          filters: defaultFilters,
          sort: defaultSort,
        }),
    }),
    {
      name: 'finance-dashboard',
      partialize: (s) => ({
        transactions: s.transactions,
        role: s.role,
        theme: s.theme,
      }),
    },
  ),
)

export function selectFilteredSortedTransactions(state: FinanceState): Transaction[] {
  const list = state.transactions.filter((t) =>
    matchesFilters(t, state.filters),
  )
  return sortTransactions(list, state.sort)
}

export function selectCategories(state: FinanceState): string[] {
  const set = new Set(state.transactions.map((t) => t.category))
  return Array.from(set).sort((a, b) => a.localeCompare(b))
}

export function selectSummary(state: FinanceState) {
  const income = state.transactions
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0)
  const expenses = state.transactions
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0)
  return {
    totalIncome: income,
    totalExpenses: expenses,
    balance: income - expenses,
  }
}

/** Monthly net (income - expense) keyed by YYYY-MM for charts */
export function selectMonthlyNet(
  transactions: Transaction[],
): { month: string; label: string; net: number; balance: number }[] {
  const byMonth = new Map<string, { income: number; expense: number }>()
  for (const t of transactions) {
    const key = t.date.slice(0, 7)
    const cur = byMonth.get(key) ?? { income: 0, expense: 0 }
    if (t.type === 'income') cur.income += t.amount
    else cur.expense += t.amount
    byMonth.set(key, cur)
  }
  const keys = Array.from(byMonth.keys()).sort()
  let running = 0
  return keys.map((k) => {
    const { income, expense } = byMonth.get(k)!
    const net = income - expense
    running += net
    const [y, m] = k.split('-')
    const label = new Date(Number(y), Number(m) - 1, 1).toLocaleString(
      'en-US',
      { month: 'short', year: '2-digit' },
    )
    return { month: k, label, net, balance: running }
  })
}

export function selectExpenseByCategory(transactions: Transaction[]) {
  const map = new Map<string, number>()
  for (const t of transactions) {
    if (t.type !== 'expense') continue
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount)
  }
  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
}
